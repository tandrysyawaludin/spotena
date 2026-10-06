'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

import { getLiveStream } from '@/api/live';

// Backwards-compat: every old share / bookmark of /live/<id> now resolves
// the host username and replaces the URL with /<username>, the canonical
// channel path. If the stream id is unknown (already ended, mistyped) we
// fall back to the browse page.
export default function LiveByIdRedirect() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();

  useEffect(() => {
    if (!id) {
      router.replace('/live');
      return;
    }
    let cancelled = false;
    getLiveStream(id)
      .then(({ data }) => {
        if (cancelled) return;
        router.replace(`/${data.stream.host_username}`);
      })
      .catch(() => {
        if (!cancelled) router.replace('/live');
      });
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  return (
    <div className="flex justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  );
}
