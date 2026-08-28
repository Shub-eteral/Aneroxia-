'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, BookOpen, Smile, Sparkles, Wind, Shield, Settings, LogOut, Users, Brain, Anchor } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { SerenityLogo } from '../brand/SerenityLogo';

export const Sidebar = () => {
  const pathname = usePathname();
  const logout = useAuthStore(state => state.logout);
  const userName = useAuthStore(state => state.userName);

  const links = [
    { href: '/companion', label: 'AI Companion', icon: MessageSquare },
    { href: '/sanctuary-chat', label: 'Peer Support', icon: Users },
    { href: '/journal', label: 'Journal', icon: BookOpen },
    { href: '/mood', label: 'Mood Log', icon: Smile },
    { href: '/insights', label: 'Insights', icon: Sparkles },
    { href: '/breathing', label: 'Breathing', icon: Wind },
    { href: '/grounding', label: 'Sensory Grounding', icon: Anchor },
    { href: '/memory', label: 'AI Memory Privacy', icon: Brain },
    { href: '/wisdom', label: 'Wisdom Library', icon: Shield },
  ];



  return (
    <aside className="w-64 glass border-r border-sage-200/50 flex flex-col justify-between h-screen fixed left-0 top-0 p-6 z-20 shadow-sm">
      <div className="flex flex-col space-y-6">
        {/* Brand */}
        <div className="px-2 flex items-center space-x-2">
          <SerenityLogo className="h-12 w-12" priority />
          <span className="font-medium tracking-wide text-lg text-sage-900">Serenity</span>
        </div>

        {/* Links */}
        <nav className="flex flex-col space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href} 
                className={`flex items-center space-x-3 px-4 py-2.5 rounded-2xl transition-all text-sm ${
                  active 
                    ? 'bg-sage-100/90 text-sage-900 border border-sage-300/80 font-medium shadow-sm' 
                    : 'text-sage-700 hover:bg-sage-50/80 hover:text-sage-900 border border-transparent font-light'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-sage-700' : 'text-sage-500'}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Info & Settings */}
      <div className="flex flex-col space-y-3">
        <div className="flex items-center space-x-3 px-3 py-2 bg-sage-50/60 rounded-2xl border border-sage-100">
          <div className="w-8 h-8 rounded-full bg-sage-200/80 border border-sage-300/80 flex items-center justify-center text-xs font-semibold text-sage-800 shadow-inner">
            {userName ? userName[0].toUpperCase() : 'U'}
          </div>
          <span className="text-sm font-normal text-sage-800 truncate max-w-[120px]">{userName || 'User'}</span>
        </div>
        
        <div className="border-t border-sage-200/40 pt-3 flex flex-col space-y-1">
          <Link href="/settings" className="flex items-center space-x-3 px-4 py-2 rounded-2xl text-xs text-sage-700 hover:bg-sage-50 hover:text-sage-900 font-light">
            <Settings className="w-3.5 h-3.5 text-sage-500" />
            <span>Settings</span>
          </Link>
          <button onClick={logout} className="flex items-center space-x-3 px-4 py-2 rounded-2xl text-xs text-rose-600/80 hover:bg-rose-50 hover:text-rose-700 font-light transition-all">
            <LogOut className="w-3.5 h-3.5" />
            <span>Leave Sanctuary</span>
          </button>
        </div>
      </div>
    </aside>
  );
};