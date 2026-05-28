'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/auth';
import { AuthService } from '@/services/auth.service';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Navbar() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, logout } = useAuth();
  const { accessToken, refreshToken } = useAuthStore();

  const handleLogout = async () => {
    if (refreshToken) {
      try {
        await AuthService.logout(refreshToken);
      } catch {}
    }
    logout();
    queryClient.clear();
    router.replace('/');
  };
  const dashboardHref = user?.role === 'creator' ? '/creator' : '/dashboard';

  return (
    <header className='sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
      <div className='container mx-auto flex h-16 items-center justify-between px-4'>
        <BrandLogo />

        <nav className='flex items-center gap-4'>
          <Link href='/' className='text-sm font-medium text-slate-600 transition-colors hover:text-slate-900'>
            Browse
          </Link>

          {isAuthenticated && user ? (
            <>
              <Link
                href={dashboardHref}
                className='text-sm font-medium text-slate-600 transition-colors hover:text-slate-900'
              >
                Dashboard
              </Link>
              <UserMenu user={user} onLogout={handleLogout} />
            </>
          ) : (
            <LoginButton />
          )}
        </nav>
      </div>
    </header>
  );
}

function BrandLogo() {
  return (
    <Link href='/' className='flex items-center gap-2'>
      <span className='text-xl font-bold text-slate-900'>Ocean Across</span>
      <Badge variant='secondary' className='text-xs'>
        Sessions
      </Badge>
    </Link>
  );
}

function LoginButton() {
  return (
    <Button size='sm' asChild>
      <Link href='/login'>Sign in</Link>
    </Button>
  );
}

function UserMenu({ user, onLogout }: { user: NonNullable<ReturnType<typeof useAuth>['user']>; onLogout: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className='flex items-center gap-2 rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-slate-400'>
          <Avatar className='h-8 w-8'>
            <AvatarImage src={user.avatar_url} alt={user.name} />
            <AvatarFallback>{user.name?.[0]?.toUpperCase() ?? user.email[0].toUpperCase()}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuLabel className='font-normal'>
          <div className='flex flex-col gap-1'>
            <p className='text-sm font-medium truncate'>{user.name || 'User'}</p>
            <p className='text-xs text-slate-500 truncate'>{user.email}</p>
            <Badge variant='outline' className='w-fit text-xs capitalize'>
              {user.role}
            </Badge>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={user.role === 'creator' ? '/creator' : '/dashboard'}>Dashboard</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className='text-red-600 focus:text-red-600' onClick={onLogout}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
