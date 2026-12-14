import { LettersLab } from './lab';

// /logo/letters: the HYPER LOCAL wordmark as live letters, to try the moves (exploration only)
export const metadata = { title: 'Hyper Local letters lab', robots: { index: false, follow: false } };

export default function Page() {
  return <LettersLab />;
}
