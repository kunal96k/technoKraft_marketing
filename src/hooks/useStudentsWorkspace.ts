import { useCallback, useMemo, useState } from 'react';
import {
  buildImportHistoryDataset,
  buildStudentsDataset,
  formatIsoDateDisplay,
  type ModuleDatasetConfig,
  type ModuleRecordRow,
  type StudentDetailsMeta,
} from '../utils/moduleRecords';
import {
  createImportBatchRow,
  createStudentRow,
  formatStudentSecondary,
  getStatusTone,
  type CreateStudentInput,
  type ParsedStudentCsvRow,
} from '../utils/studentsWorkspace';

export function useStudentsWorkspace() {
  const baseStudentsDataset = useMemo(
    () =>
      buildStudentsDataset(
        60,
        'Filter by course, batch, or status and select students for WhatsApp or Email outreach.'
      ),
    []
  );
  const baseImportDataset = useMemo(() => buildImportHistoryDataset(), []);

  const [studentRows, setStudentRows] = useState<ModuleRecordRow[]>(
    () => baseStudentsDataset.rows
  );
  const [importBatchRows, setImportBatchRows] = useState<ModuleRecordRow[]>(
    () => baseImportDataset.rows
  );

  const studentsDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseStudentsDataset,
      rows: studentRows,
    }),
    [baseStudentsDataset, studentRows]
  );

  const importDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseImportDataset,
      rows: importBatchRows,
    }),
    [baseImportDataset, importBatchRows]
  );

  const addStudent = useCallback((input: CreateStudentInput): ModuleRecordRow => {
    let created!: ModuleRecordRow;
    setStudentRows((prev) => {
      created = createStudentRow(input, 1300 + prev.length);
      return [created, ...prev];
    });
    return created;
  }, []);

  const updateStudent = useCallback(
    (
      id: string,
      patch: {
        fullName: string;
        mobile: string;
        secondaryMobile?: string;
        email?: string;
        course: string;
        batch: string;
        city?: string;
        status: string;
        admissionDate?: string;
        leadSource?: string;
        assignedTo?: string;
        notes?: string;
      }
    ) => {
      const cleanName = patch.fullName.trim();
      const cleanMobile = patch.mobile.trim();
      const cleanEmail = (patch.email ?? '').trim();
      const cleanCourse = patch.course.trim();
      const cleanBatch = patch.batch.trim() || 'General Batch';
      const isoDate = patch.admissionDate?.trim() || '2026-12-17';

      setStudentRows((prev) =>
        prev.map((row) => {
          if (row.id !== id) return row;
          const nextMeta: StudentDetailsMeta = {
            ...(row.studentMeta ?? { mobile: cleanMobile, course: cleanCourse, batch: cleanBatch }),
            regNo: row.studentMeta?.regNo ?? row.id,
            mobile: cleanMobile,
            secondaryMobile: patch.secondaryMobile?.trim() || undefined,
            email: cleanEmail || undefined,
            course: cleanCourse,
            batch: cleanBatch,
            city: patch.city?.trim() || undefined,
            admissionDate: isoDate,
            leadSource: patch.leadSource?.trim() || undefined,
            assignedTo: patch.assignedTo?.trim() || undefined,
            notes: patch.notes?.trim() || undefined,
          };
          return {
            ...row,
            primary: cleanName,
            secondary: formatStudentSecondary(cleanMobile, cleanEmail, patch.city),
            category: cleanCourse,
            channelOrScope: cleanBatch,
            createdBy: patch.assignedTo?.trim() || row.createdBy,
            status: patch.status,
            statusTone: getStatusTone(patch.status),
            isoDate,
            updatedAt: formatIsoDateDisplay(isoDate),
            studentMeta: nextMeta,
          };
        })
      );
    },
    []
  );

  const importValidStudents = useCallback(
    (options: {
      fileName: string;
      targetCourse: string;
      targetBatch: string;
      csvFormatLabel: string;
      parsedRows: ParsedStudentCsvRow[];
      skippedCount: number;
    }) => {
      const validRows = options.parsedRows.filter((r) => r.isValid);
      if (validRows.length === 0) return;

      setStudentRows((prev) => {
        const nextSequenceStart = 1500 + prev.length;
        const added = validRows.map((parsed, idx) =>
          createStudentRow(
            {
              regNo: parsed.regNo,
              fullName: parsed.fullName,
              email: parsed.email,
              mobile: parsed.mobile,
              secondaryMobile: parsed.secondaryMobile,
              course: parsed.course || options.targetCourse,
              batch: parsed.batch || options.targetBatch,
              status: parsed.status,
              admissionDate: parsed.admissionDate,
              leadSource: parsed.leadSource,
              assignedTo: parsed.assignedTo,
              notes: parsed.notes,
            },
            nextSequenceStart + idx
          )
        );
        return [...added, ...prev];
      });

      setImportBatchRows((prev) => [
        createImportBatchRow({
          sequenceNumber: 450 + prev.length,
          fileName: options.fileName,
          targetCourse: options.targetCourse,
          csvFormat: options.csvFormatLabel,
          importedCount: validRows.length,
          skippedCount: options.skippedCount,
        }),
        ...prev,
      ]);
    },
    []
  );

  return {
    studentRows,
    setStudentRows,
    importBatchRows,
    setImportBatchRows,
    studentsDataset,
    importDataset,
    addStudent,
    updateStudent,
    importValidStudents,
  };
}
