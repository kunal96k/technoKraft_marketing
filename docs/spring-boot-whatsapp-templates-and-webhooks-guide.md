# Spring Boot + MySQL Implementation Guide: Meta WhatsApp Templates & Webhooks

A complete backend reference for connecting **TechnoKraft Marketing Hub** to the **Meta WhatsApp Cloud API** using **Spring Boot (Java 17/21)** and **MySQL**.

Covers:
1. Creating WhatsApp templates in your system and submitting them to Meta WhatsApp Manager.
2. Receiving real-time **Approval / Rejection** updates via **Meta Webhooks**.
3. Backup **Sync Status** API & scheduled polling.
4. Tracking **Sent / Delivered / Read / Failed** message statuses for logs & billing.
5. Security (signature verification, secret handling, validation rules).

---

## 1. Cost Summary (Meta Charges)

| Action | Meta API Cost |
| --- | --- |
| Create & submit templates via API | **Free (₹0)** |
| Edit / delete templates via API | **Free (₹0)** |
| Sync / check template approval status (`GET`) | **Free (₹0)** |
| Receive webhooks (template status + delivery/read/failed logs) | **Free (₹0)** |
| Send WhatsApp template messages (Marketing / Utility / Auth) | **Paid** (per Meta's rate card by country & category) |

> **Infrastructure note:** Meta requires a **public HTTPS URL** for your webhook endpoint. For local development, use free tools like `ngrok` or `Cloudflare Tunnel`. In production, use your server domain with SSL.

---

## 2. One-Time Meta Developer Setup

1. Open [Meta for Developers](https://developers.facebook.com/) → create or select your **Business App** → add the **WhatsApp** product.
2. From **Meta Business Suite → Business Settings → System Users**, create a **System User** (Admin role) and assign your WhatsApp Business Account (WABA).
3. Generate a **Permanent System User Access Token** with these permissions:
   - `whatsapp_business_management` (create/sync/delete templates)
   - `whatsapp_business_messaging` (send messages)
4. Collect and keep these values in environment variables (never commit them to Git):
   - `META_WABA_ID` — WhatsApp Business Account ID
   - `META_PHONE_NUMBER_ID` — Phone Number ID used for sending
   - `META_ACCESS_TOKEN` — Permanent System User Access Token
   - `META_APP_SECRET` — From App Settings → Basic (used to verify webhook signatures)
   - `META_WEBHOOK_VERIFY_TOKEN` — Any random strong secret string you invent
   - `META_GRAPH_VERSION` — e.g. `v21.0`

---

## 3. Spring Boot Configuration (`application.yml`)

```yaml
spring:
  datasource:
    url: jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:technokraft_marketing}
    username: ${DB_USERNAME:root}
    password: ${DB_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: validate # Use Flyway/Liquibase migrations in production
    open-in-view: false

meta:
  whatsapp:
    graph-url: https://graph.facebook.com/${META_GRAPH_VERSION:v21.0}
    waba-id: ${META_WABA_ID}
    phone-number-id: ${META_PHONE_NUMBER_ID}
    access-token: ${META_ACCESS_TOKEN}
    app-secret: ${META_APP_SECRET}
    webhook-verify-token: ${META_WEBHOOK_VERIFY_TOKEN}
```

Enable scheduling in your main application class if you want periodic backup syncing:

```java
@SpringBootApplication
@EnableScheduling
public class MarketingHubApplication {
    public static void main(String[] args) {
        SpringApplication.run(MarketingHubApplication.class, args);
    }
}
```

---

## 4. MySQL Database Schema

```sql
CREATE TABLE whatsapp_templates (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    meta_template_id  VARCHAR(100) NULL UNIQUE,
    name              VARCHAR(120) NOT NULL UNIQUE,   -- lowercase, digits, underscore only
    category          ENUM('UTILITY', 'MARKETING', 'AUTHENTICATION') NOT NULL DEFAULT 'UTILITY',
    language          VARCHAR(20) NOT NULL DEFAULT 'en_US',
    header_text       VARCHAR(255) NULL,
    body_text         TEXT NOT NULL,                  -- uses {{1}}, {{2}} placeholders
    body_examples_json JSON NULL,                     -- e.g. ["Rahul", "Full Stack Java"]
    footer_text       VARCHAR(255) NULL,
    status            ENUM('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'PAUSED', 'DISABLED') NOT NULL DEFAULT 'DRAFT',
    rejection_reason  TEXT NULL,
    last_synced_at    DATETIME NULL,
    created_by        VARCHAR(120) NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_wa_templates_status (status),
    INDEX idx_wa_templates_meta_id (meta_template_id)
);

CREATE TABLE whatsapp_message_logs (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    campaign_id       BIGINT NULL,
    student_id        VARCHAR(64) NULL,
    recipient_phone   VARCHAR(25) NOT NULL,
    template_name     VARCHAR(120) NOT NULL,
    meta_message_id   VARCHAR(150) NULL UNIQUE,       -- wamid.HBgM...
    status            ENUM('QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED') NOT NULL DEFAULT 'QUEUED',
    error_code        VARCHAR(40) NULL,
    error_message     TEXT NULL,
    unit_cost_inr     DECIMAL(10, 4) NOT NULL DEFAULT 0.0000,
    sent_at           DATETIME NULL,
    delivered_at      DATETIME NULL,
    read_at           DATETIME NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_wa_logs_status (status),
    INDEX idx_wa_logs_created_at (created_at),
    INDEX idx_wa_logs_meta_msg_id (meta_message_id)
);
```

---

## 5. Template Lifecycle Flow

```text
Admin creates template in UI
        │
        ▼
Saved in MySQL as status = 'DRAFT'
        │
        ▼  (Admin clicks "Submit to Meta")
Spring Boot calls POST /{WABA_ID}/message_templates
        │
        ▼
Meta returns { "id": "1234567890", "status": "PENDING" }
        │
        ▼
MySQL updated: meta_template_id = '1234567890', status = 'PENDING'
        │
        ├──── Real-time: Meta calls POST /api/webhooks/meta (message_template_status_update)
        └──── Backup:    GET /{WABA_ID}/message_templates (Manual "Sync Status" or @Scheduled)
        │
        ▼
MySQL updated: status = 'APPROVED' (or 'REJECTED' + rejection_reason)
        │
        ▼
Only status = 'APPROVED' templates appear in "Send WhatsApp" campaign composer
```

---

## 6. Key Spring Boot Classes

### 6.1 Properties Record (`MetaWhatsAppProperties.java`)

```java
@ConfigurationProperties(prefix = "meta.whatsapp")
public record MetaWhatsAppProperties(
    String graphUrl,
    String wabaId,
    String phoneNumberId,
    String accessToken,
    String appSecret,
    String webhookVerifyToken
) {}
```

Register with `@EnableConfigurationProperties(MetaWhatsAppProperties.class)`.

---

### 6.2 JPA Entity (`WhatsAppTemplate.java`)

```java
@Entity
@Table(name = "whatsapp_templates")
public class WhatsAppTemplate {

    public enum Category { UTILITY, MARKETING, AUTHENTICATION }
    public enum Status { DRAFT, PENDING, APPROVED, REJECTED, PAUSED, DISABLED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "meta_template_id", unique = true)
    private String metaTemplateId;

    @Column(nullable = false, unique = true, length = 120)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category = Category.UTILITY;

    @Column(nullable = false, length = 20)
    private String language = "en_US";

    @Column(name = "header_text")
    private String headerText;

    @Column(name = "body_text", nullable = false, columnDefinition = "TEXT")
    private String bodyText;

    @Column(name = "body_examples_json", columnDefinition = "JSON")
    private String bodyExamplesJson;

    @Column(name = "footer_text")
    private String footerText;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.DRAFT;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "last_synced_at")
    private LocalDateTime lastSyncedAt;

    // Standard getters/setters
}
```

### 6.3 Repository (`WhatsAppTemplateRepository.java`)

```java
public interface WhatsAppTemplateRepository extends JpaRepository<WhatsAppTemplate, Long> {
    Optional<WhatsAppTemplate> findByMetaTemplateId(String metaTemplateId);
    Optional<WhatsAppTemplate> findByName(String name);
    List<WhatsAppTemplate> findByStatusOrderByNameAsc(WhatsAppTemplate.Status status);
}
```

---

### 6.4 Template Service (`MetaWhatsAppTemplateService.java`)

Uses Spring Boot 3.2+ `RestClient` (add `spring-boot-starter-web`).

```java
@Service
public class MetaWhatsAppTemplateService {

    private final RestClient restClient;
    private final MetaWhatsAppProperties props;
    private final WhatsAppTemplateRepository repository;
    private final ObjectMapper objectMapper;

    public MetaWhatsAppTemplateService(
            MetaWhatsAppProperties props,
            WhatsAppTemplateRepository repository,
            ObjectMapper objectMapper
    ) {
        this.props = props;
        this.repository = repository;
        this.objectMapper = objectMapper;
        this.restClient = RestClient.builder()
                .baseUrl(props.graphUrl())
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + props.accessToken())
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    /**
     * 1. Submit an existing DRAFT or REJECTED template to Meta WhatsApp Manager.
     */
    @Transactional
    public WhatsAppTemplate submitToMeta(Long localId) {
        WhatsAppTemplate tpl = repository.findById(localId)
                .orElseThrow(() -> new IllegalArgumentException("Template not found: " + localId));

        validateTemplateName(tpl.getName());

        List<Map<String, Object>> components = new ArrayList<>();

        if (tpl.getHeaderText() != null && !tpl.getHeaderText().isBlank()) {
            components.add(Map.of(
                    "type", "HEADER",
                    "format", "TEXT",
                    "text", tpl.getHeaderText().trim()
            ));
        }

        Map<String, Object> bodyComponent = new LinkedHashMap<>();
        bodyComponent.put("type", "BODY");
        bodyComponent.put("text", tpl.getBodyText().trim());

        List<String> examples = parseExamples(tpl.getBodyExamplesJson());
        if (!examples.isEmpty()) {
            bodyComponent.put("example", Map.of("body_text", List.of(examples)));
        }
        components.add(bodyComponent);

        if (tpl.getFooterText() != null && !tpl.getFooterText().isBlank()) {
            components.add(Map.of(
                    "type", "FOOTER",
                    "text", tpl.getFooterText().trim()
            ));
        }

        Map<String, Object> payload = Map.of(
                "name", tpl.getName(),
                "category", tpl.getCategory().name(),
                "language", tpl.getLanguage(),
                "components", components
        );

        JsonNode response = restClient.post()
                .uri("/{wabaId}/message_templates", props.wabaId())
                .body(payload)
                .retrieve()
                .body(JsonNode.class);

        if (response == null || !response.has("id")) {
            throw new IllegalStateException("Unexpected Meta API response when submitting template.");
        }

        tpl.setMetaTemplateId(response.get("id").asText());
        String statusStr = response.path("status").asText("PENDING").toUpperCase();
        tpl.setStatus(parseStatus(statusStr));
        tpl.setRejectionReason(null);
        tpl.setLastSyncedAt(LocalDateTime.now());
        return repository.save(tpl);
    }

    /**
     * 2. Pull latest approval statuses from Meta (manual "Sync Status" button or @Scheduled job).
     */
    @Transactional
    public int syncStatusesFromMeta() {
        String nextUrl = "/" + props.wabaId()
                + "/message_templates?fields=id,name,status,category,language,rejected_reason&limit=100";

        int updated = 0;
        while (nextUrl != null) {
            JsonNode response = restClient.get()
                    .uri(nextUrl)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null) break;

            for (JsonNode item : response.path("data")) {
                String metaId = item.path("id").asText(null);
                String name = item.path("name").asText(null);
                String statusStr = item.path("status").asText("PENDING").toUpperCase();
                String rejectedReason = item.path("rejected_reason").asText(null);

                WhatsAppTemplate tpl = (metaId != null ? repository.findByMetaTemplateId(metaId) : Optional.<WhatsAppTemplate>empty())
                        .or(() -> name != null ? repository.findByName(name) : Optional.empty())
                        .orElse(null);

                if (tpl != null) {
                    tpl.setMetaTemplateId(metaId);
                    tpl.setStatus(parseStatus(statusStr));
                    tpl.setRejectionReason("NONE".equalsIgnoreCase(rejectedReason) ? null : rejectedReason);
                    tpl.setLastSyncedAt(LocalDateTime.now());
                    repository.save(tpl);
                    updated++;
                }
            }

            JsonNode nextNode = response.path("paging").path("next");
            nextUrl = nextNode.isTextual() ? nextNode.asText() : null;
        }
        return updated;
    }

    /**
     * Backup automatic sync every 30 minutes (in case a webhook was missed).
     */
    @Scheduled(fixedDelayString = "PT30M")
    public void scheduledSync() {
        try {
            syncStatusesFromMeta();
        } catch (Exception ex) {
            // Log error; do not crash scheduler
        }
    }

    private void validateTemplateName(String name) {
        if (name == null || !name.matches("^[a-z0-9_]{1,120}$")) {
            throw new IllegalArgumentException(
                    "Template name must contain only lowercase letters, numbers, and underscores."
            );
        }
    }

    private List<String> parseExamples(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private WhatsAppTemplate.Status parseStatus(String raw) {
        return switch (raw) {
            case "APPROVED" -> WhatsAppTemplate.Status.APPROVED;
            case "REJECTED" -> WhatsAppTemplate.Status.REJECTED;
            case "PAUSED" -> WhatsAppTemplate.Status.PAUSED;
            case "DISABLED" -> WhatsAppTemplate.Status.DISABLED;
            default -> WhatsAppTemplate.Status.PENDING;
        };
    }
}
```

> **Meta Validation Rules to Enforce in Your Form & Backend:**
> - `name`: lowercase letters, numbers, and underscores only (no spaces, no uppercase).
> - Body variables: sequential `{{1}}`, `{{2}}`, `{{3}}` (do not skip numbers).
> - Always include realistic `example.body_text` values if your body uses variables, otherwise Meta rejects the submission.
> - Variables cannot appear at the very start or very end of a template body with no surrounding text (add words around them).
> - Avoid converting custom UI placeholders like `{{student_name}}` literally to Meta — map them to `{{1}}` on submission and track the mapping.

---

### 6.5 Template REST Controller (`WhatsAppTemplateController.java`)

```java
@RestController
@RequestMapping("/api/whatsapp/templates")
public class WhatsAppTemplateController {

    private final WhatsAppTemplateRepository repository;
    private final MetaWhatsAppTemplateService metaService;

    public WhatsAppTemplateController(
            WhatsAppTemplateRepository repository,
            MetaWhatsAppTemplateService metaService
    ) {
        this.repository = repository;
        this.metaService = metaService;
    }

    @GetMapping
    public List<WhatsAppTemplate> list(@RequestParam(required = false) WhatsAppTemplate.Status status) {
        return status != null
                ? repository.findByStatusOrderByNameAsc(status)
                : repository.findAll(Sort.by(Sort.Direction.DESC, "updatedAt"));
    }

    @PostMapping("/{id}/submit")
    public WhatsAppTemplate submitToMeta(@PathVariable Long id) {
        return metaService.submitToMeta(id);
    }

    @PostMapping("/sync")
    public Map<String, Object> syncStatuses() {
        int updated = metaService.syncStatusesFromMeta();
        return Map.of("updatedCount", updated, "syncedAt", LocalDateTime.now());
    }
}
```

*(Protect all `/api/whatsapp/**` routes with your Spring Security JWT/session authentication and role checks.)*

---

## 7. Meta Webhook Controller (`MetaWebhookController.java`)

Make sure `/api/webhooks/meta` is **publicly accessible** (permitted in Spring Security) because Meta calls it directly from outside — and verify every POST request using **`X-Hub-Signature-256`** HMAC-SHA256!

```java
@RestController
@RequestMapping("/api/webhooks/meta")
public class MetaWebhookController {

    private final MetaWhatsAppProperties props;
    private final WhatsAppTemplateRepository templateRepository;
    private final WhatsAppMessageLogRepository messageLogRepository;
    private final ObjectMapper objectMapper;

    public MetaWebhookController(
            MetaWhatsAppProperties props,
            WhatsAppTemplateRepository templateRepository,
            WhatsAppMessageLogRepository messageLogRepository,
            ObjectMapper objectMapper
    ) {
        this.props = props;
        this.templateRepository = templateRepository;
        this.messageLogRepository = messageLogRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * 1. One-time verification handshake when configuring webhook URL in Meta App Dashboard.
     */
    @GetMapping
    public ResponseEntity<String> verifyWebhook(
            @RequestParam("hub.mode") String mode,
            @RequestParam("hub.verify_token") String verifyToken,
            @RequestParam("hub.challenge") String challenge
    ) {
        if ("subscribe".equals(mode) && MessageDigest.isEqual(
                verifyToken.getBytes(StandardCharsets.UTF_8),
                props.webhookVerifyToken().getBytes(StandardCharsets.UTF_8)
        )) {
            return ResponseEntity.ok(challenge);
        }
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Verification failed");
    }

    /**
     * 2. Receive real-time template approval updates & message delivery statuses.
     */
    @PostMapping
    public ResponseEntity<String> handleWebhook(
            @RequestHeader(value = "X-Hub-Signature-256", required = false) String signatureHeader,
            @RequestBody byte[] rawBody
    ) {
        if (!isValidSignature(rawBody, signatureHeader)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid signature");
        }

        try {
            JsonNode root = objectMapper.readTree(rawBody);
            for (JsonNode entry : root.path("entry")) {
                for (JsonNode change : entry.path("changes")) {
                    String field = change.path("field").asText("");
                    JsonNode value = change.path("value");

                    if ("message_template_status_update".equals(field)) {
                        processTemplateStatusUpdate(value);
                    } else if ("messages".equals(field)) {
                        processMessageStatuses(value);
                    }
                }
            }
        } catch (Exception ex) {
            // Log parsing error internally; still return 200 if payload structure is acknowledged
            // to prevent Meta from aggressively disabling the webhook on malformed edge events.
        }

        // Always respond quickly with 200 OK
        return ResponseEntity.ok("EVENT_RECEIVED");
    }

    private void processTemplateStatusUpdate(JsonNode value) {
        String metaTemplateId = value.path("message_template_id").asText(null);
        String templateName = value.path("message_template_name").asText(null);
        String event = value.path("event").asText("").toUpperCase();
        String reason = value.path("reason").asText(null);

        if (metaTemplateId == null && templateName == null) return;

        Optional<WhatsAppTemplate> match = metaTemplateId != null
                ? templateRepository.findByMetaTemplateId(metaTemplateId)
                : Optional.empty();
        if (match.isEmpty() && templateName != null) {
            match = templateRepository.findByName(templateName);
        }

        match.ifPresent(tpl -> {
            switch (event) {
                case "APPROVED" -> {
                    tpl.setStatus(WhatsAppTemplate.Status.APPROVED);
                    tpl.setRejectionReason(null);
                }
                case "REJECTED" -> {
                    tpl.setStatus(WhatsAppTemplate.Status.REJECTED);
                    tpl.setRejectionReason("NONE".equalsIgnoreCase(reason) ? "Rejected by Meta" : reason);
                }
                case "PAUSED" -> tpl.setStatus(WhatsAppTemplate.Status.PAUSED);
                case "DISABLED" -> tpl.setStatus(WhatsAppTemplate.Status.DISABLED);
                default -> tpl.setStatus(WhatsAppTemplate.Status.PENDING);
            }
            tpl.setLastSyncedAt(LocalDateTime.now());
            templateRepository.save(tpl);
        });
    }

    private void processMessageStatuses(JsonNode value) {
        for (JsonNode statusNode : value.path("statuses")) {
            String metaMessageId = statusNode.path("id").asText(null);
            String status = statusNode.path("status").asText("").toUpperCase();
            if (metaMessageId == null) continue;

            messageLogRepository.findByMetaMessageId(metaMessageId).ifPresent(log -> {
                switch (status) {
                    case "SENT" -> {
                        log.setStatus(WhatsAppMessageLog.Status.SENT);
                        if (log.getSentAt() == null) log.setSentAt(LocalDateTime.now());
                    }
                    case "DELIVERED" -> {
                        log.setStatus(WhatsAppMessageLog.Status.DELIVERED);
                        if (log.getDeliveredAt() == null) log.setDeliveredAt(LocalDateTime.now());
                    }
                    case "READ" -> {
                        log.setStatus(WhatsAppMessageLog.Status.READ);
                        if (log.getReadAt() == null) log.setReadAt(LocalDateTime.now());
                    }
                    case "FAILED" -> {
                        log.setStatus(WhatsAppMessageLog.Status.FAILED);
                        JsonNode firstError = statusNode.path("errors").path(0);
                        log.setErrorCode(firstError.path("code").asText(null));
                        log.setErrorMessage(firstError.path("title").asText("Delivery failed"));
                    }
                    default -> { /* ignore unknown */ }
                }
                messageLogRepository.save(log);
            });
        }
    }

    private boolean isValidSignature(byte[] rawBody, String signatureHeader) {
        if (signatureHeader == null || !signatureHeader.startsWith("sha256=")) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(
                    props.appSecret().getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            );
            mac.init(keySpec);
            String expectedHex = HexFormat.of().formatHex(mac.doFinal(rawBody));
            String providedHex = signatureHeader.substring("sha256=".length());
            return MessageDigest.isEqual(
                    expectedHex.getBytes(StandardCharsets.UTF_8),
                    providedHex.getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            return false;
        }
    }
}
```

### Example Webhook Payload Sent by Meta (`message_template_status_update`)

```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "WABA_ID",
      "changes": [
        {
          "field": "message_template_status_update",
          "value": {
            "event": "APPROVED",
            "message_template_id": 1234567890,
            "message_template_name": "batch_schedule_update",
            "message_template_language": "en_US",
            "reason": "NONE"
          }
        }
      ]
    }
  ]
}
```

*(If rejected, `"event": "REJECTED"` and `"reason"` contains the reason, e.g. `"INVALID_FORMAT"` or `"TAG_CONTENT_MISMATCH"`.)*

---

## 8. Subscribe to Webhook Fields in Meta App Dashboard

1. Go to **Meta App Dashboard → WhatsApp → Configuration → Webhook**.
2. Enter:
   - **Callback URL:** `https://your-domain.com/api/webhooks/meta`
   - **Verify Token:** the exact value of `META_WEBHOOK_VERIFY_TOKEN`
3. Click **Verify and Save** (Meta immediately calls your `GET /api/webhooks/meta`).
4. Under **Webhook Fields**, click **Manage** and subscribe to:
   - **`message_template_status_update`** (required for template approval/rejection)
   - **`messages`** (required for sent/delivered/read/failed message logs)

---

## 9. Local Testing Checklist

1. Run your Spring Boot app locally on port `8080`.
2. Start a tunnel:
   ```bash
   ngrok http 8080
   ```
3. Temporarily set Meta's Callback URL to `https://<your-ngrok-id>.ngrok-free.app/api/webhooks/meta`.
4. Click **Verify and Save** and confirm `200 OK` in your Spring Boot logs.
5. In Meta's Webhook tester (next to `message_template_status_update`), click **Test** and confirm your DB row updates cleanly.
6. Create a real `UTILITY` template via `POST /api/whatsapp/templates/{id}/submit`, confirm it appears in **Meta WhatsApp Manager** with status `In Review / Pending`, and watch it switch to `Approved` when Meta finishes reviewing (typically within minutes to a few hours).

---

## 10. Production Security & Reliability Checklist

- **Secrets:** Keep `META_ACCESS_TOKEN`, `META_APP_SECRET`, and `META_WEBHOOK_VERIFY_TOKEN` strictly in server environment variables (never in React frontend or Git).
- **Signature check:** Never skip `X-Hub-Signature-256` validation on `POST /api/webhooks/meta`.
- **Idempotency:** Webhooks can be delivered more than once; updating by `meta_template_id` and `meta_message_id` ensures duplicate events never create duplicate rows.
- **Fast response:** Return `200 OK` quickly; if your message log volume grows high, push incoming webhook events onto an async executor / queue.
- **CORS & Auth:** Permit `/api/webhooks/meta` publicly (protected by HMAC signature), and require authenticated admin/operator JWT for `/api/whatsapp/templates/**`.
- **Campaign safety:** In **Send WhatsApp**, filter templates strictly to `status = 'APPROVED'` so operators can never accidentally dispatch a `DRAFT`, `PENDING`, or `REJECTED` template.
- **Billing match:** Use `whatsapp_message_logs.status` (`SENT` / `DELIVERED`) with your configured per-request ₹ rate to match actual usage totals against Meta's invoice for any **From–To** date range.
