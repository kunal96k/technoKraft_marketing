import { useCallback, useMemo, useState } from 'react';
import {
  buildUsersDataset,
  type ModuleDatasetConfig,
  type ModuleRecordRow,
} from '../utils/moduleRecords';
import {
  applyUserAccountPatch,
  applyUserPasswordReset,
  createUserRecordRow,
  revokeUserSession,
  toggleUserActiveState,
  toggleUserLockState,
  type UserAccountFormInput,
} from '../utils/usersWorkspace';

export function useUsersWorkspace(operatorName: string) {
  const baseUsersDataset = useMemo(
    () =>
      buildUsersDataset(
        16,
        'Manage operator login credentials, module access permissions, password resets, and account security.'
      ),
    []
  );

  const [userRows, setUserRows] = useState<ModuleRecordRow[]>(
    () => baseUsersDataset.rows
  );

  const usersDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseUsersDataset,
      rows: userRows,
    }),
    [baseUsersDataset, userRows]
  );

  const addUser = useCallback(
    (input: UserAccountFormInput): ModuleRecordRow => {
      const created = createUserRecordRow(
        input,
        200 + userRows.length,
        operatorName
      );
      setUserRows((prev) => [created, ...prev]);
      return created;
    },
    [operatorName, userRows.length]
  );

  const updateUser = useCallback(
    (
      id: string,
      patch: UserAccountFormInput & { resetFailedAttempts?: boolean }
    ) => {
      setUserRows((prev) =>
        prev.map((row) =>
          row.id === id ? applyUserAccountPatch(row, patch) : row
        )
      );
    },
    []
  );

  const lockUnlockUser = useCallback(
    (id: string, lock: boolean, reason?: string) => {
      setUserRows((prev) =>
        prev.map((row) =>
          row.id === id ? toggleUserLockState(row, lock, reason) : row
        )
      );
    },
    []
  );

  const activateDeactivateUser = useCallback((id: string, active: boolean) => {
    setUserRows((prev) =>
      prev.map((row) =>
        row.id === id ? toggleUserActiveState(row, active) : row
      )
    );
  }, []);

  const resetUserPassword = useCallback(
    (id: string, forceChangeOnNextLogin: boolean) => {
      setUserRows((prev) =>
        prev.map((row) =>
          row.id === id
            ? applyUserPasswordReset(row, { forceChangeOnNextLogin })
            : row
        )
      );
    },
    []
  );

  const revokeSessions = useCallback((id: string) => {
    setUserRows((prev) =>
      prev.map((row) => (row.id === id ? revokeUserSession(row) : row))
    );
  }, []);

  return {
    userRows,
    setUserRows,
    usersDataset,
    addUser,
    updateUser,
    lockUnlockUser,
    activateDeactivateUser,
    resetUserPassword,
    revokeSessions,
  };
}
