export function sessionDraftKey(userId: string, editId?: string | null) {
  return 'vg-draft-' + userId + '-' + (editId || 'new');
}
