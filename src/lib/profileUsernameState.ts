import {
  canonicalizeUsernameCandidate,
  usernameCandidateError,
  type UsernameAvailability,
} from './username';

/**
 * What a username edit on /profile may do.
 *
 * The profile form was the last place a name was only judged at save:
 * a short, reserved, or taken name failed after clicking Save with a
 * generic English server error, and clearing the field saved silently
 * with the old username kept (the API treats '' as "unchanged"), so a
 * creator could believe a rename happened when it had not. The claim
 * box and register form already check live (Phases 18–21); this brings
 * the same honesty to renaming. The creator's own current name is
 * 'unchanged', never 'taken' — the availability endpoint would report
 * it taken by themselves. An untrusted check ('unknown') stays
 * advisory and lets the save proceed; the server remains the arbiter.
 */
export type ProfileUsernameChange =
  | 'unchanged'
  | 'invalid'
  | 'reserved'
  | 'checking'
  | 'taken'
  | 'available'
  | 'unknown';

export function profileUsernameChange(input: {
  currentUsername: string;
  candidate: string;
  availability: UsernameAvailability | 'unknown' | null;
}): ProfileUsernameChange {
  const candidate = canonicalizeUsernameCandidate(input.candidate);
  if (candidate === canonicalizeUsernameCandidate(input.currentUsername)) {
    return 'unchanged';
  }
  const error = usernameCandidateError(candidate);
  if (error) return error;
  if (input.availability === null) return 'checking';
  return input.availability;
}

/** Whether the availability endpoint should be asked at all. */
export function shouldCheckProfileUsername(input: {
  editing: boolean;
  currentUsername: string;
  candidate: string;
}): boolean {
  if (!input.editing) return false;
  const candidate = canonicalizeUsernameCandidate(input.candidate);
  if (candidate === canonicalizeUsernameCandidate(input.currentUsername)) {
    return false;
  }
  return usernameCandidateError(candidate) === null;
}

export function canSaveProfile(input: {
  change: ProfileUsernameChange;
  saving: boolean;
  uploading: boolean;
}): boolean {
  if (input.saving || input.uploading) return false;
  return (
    input.change === 'unchanged' ||
    input.change === 'available' ||
    input.change === 'unknown'
  );
}
