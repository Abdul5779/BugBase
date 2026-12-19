import { useCallback, useEffect, useState } from 'react';
import { bugService } from '../services/bugService';

const EMPTY = { comments: [], activity: [], loading: true, error: null };

// Comments and history for the bug open in the panel. Both load in parallel.
// `version` reloads history after the bug itself is edited.
export function useBugThread(bugId, version) {
  const [state, setState] = useState(EMPTY);

  useEffect(() => {
    if (!bugId) return undefined;
    let active = true;
    Promise.all([bugService.getComments(bugId), bugService.getBugActivity(bugId)])
      .then(([comments, activity]) => {
        if (active) setState({ comments, activity, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setState((s) => ({ ...s, loading: false, error: err.message || 'Could not load comments.' }));
      });
    return () => {
      active = false;
    };
  }, [bugId, version]);

  // Posts a comment and returns the updated bug (new commentCount) for the list
  const addComment = useCallback(
    async (body) => {
      const { comment, bug } = await bugService.addComment(bugId, body);
      setState((s) => ({ ...s, comments: [...s.comments, comment] }));
      return bug;
    },
    [bugId],
  );

  return { ...state, addComment };
}
