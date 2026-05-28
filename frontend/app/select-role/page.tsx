'use client';

import { useRouter } from 'next/navigation';
import { useSetRole } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, BookOpen, Sparkles } from 'lucide-react';

export default function SelectRolePage() {
  const router = useRouter();
  const setRole = useSetRole();

  const handleSelectRole = (role: 'user' | 'creator') => {
    setRole.mutate(role, {
      onSuccess: ({ role }) => {
        toast.success(`You're all set as a ${role}!`);
        router.replace(role === 'creator' ? '/creator' : '/');
      },
      onError: () => toast.error('Something went wrong'),
    });
  };

  return (
    <div className='flex min-h-[80vh] items-center justify-center px-4'>
      <div className='w-full max-w-md'>
        <div className='mb-8 text-center'>
          <h1 className='text-3xl font-bold text-slate-900'>Welcome aboard!</h1>
          <p className='mt-2 text-slate-500'>How would you like to use Ocean Across?</p>
        </div>

        <div className='grid gap-4'>
          <Card
            className='cursor-pointer border-2 transition-all hover:border-blue-500 hover:shadow-md'
            onClick={() => handleSelectRole('user')}
          >
            <CardHeader>
              <div className='mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100'>
                <BookOpen className='h-5 w-5 text-blue-600' />
              </div>
              <CardTitle className='flex items-center justify-between'>
                I want to learn
                {setRole.isPending && setRole.variables === 'user' && <Loader2 className='h-4 w-4 animate-spin' />}
              </CardTitle>
              <CardDescription>Browse and book sessions from creators and experts</CardDescription>
            </CardHeader>
          </Card>

          <Card
            className='cursor-pointer border-2 transition-all hover:border-purple-500 hover:shadow-md'
            onClick={() => handleSelectRole('creator')}
          >
            <CardHeader>
              <div className='mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100'>
                <Sparkles className='h-5 w-5 text-purple-600' />
              </div>
              <CardTitle className='flex items-center justify-between'>
                I want to create
                {setRole.isPending && setRole.variables === 'creator' && <Loader2 className='h-4 w-4 animate-spin' />}
              </CardTitle>
              <CardDescription>Create and manage sessions, build your audience</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
