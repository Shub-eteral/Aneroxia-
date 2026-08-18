'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, BookOpen, Smile, Sparkles, Wind, Shield, Settings, LogOut, Heart, Users, Brain, Anchor } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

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
    <aside className="w-64 glass border-r border-white/5 flex flex-col justify-between h-screen fixed left-0 top-0 p-6 z-20">
      <div className="flex flex-col space-y-8">
        {/* Brand */}
        <div className="flex items-center space-x-3 px-3">
          <Heart className="w-5 h-5 text-purple-400 fill-purple-400/20" />
          <span className="font-medium tracking-wide text-lg">Serenity</span>
        </div>

        {/* Links */}
        <nav className="flex flex-col space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href} 
                className={`flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all text-sm font-light ${
                  active 
                    ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Info & Settings */}
      <div className="flex flex-col space-y-4">
        <div className="flex items-center space-x-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xs font-medium text-purple-300">
            {userName ? userName[0].toUpperCase() : 'U'}
          </div>
          <span className="text-sm font-light text-gray-300 truncate max-w-[120px]">{userName || 'User'}</span>
        </div>
        
        <div className="border-t border-white/5 pt-4 flex flex-col space-y-1">
          <Link href="/settings" className="flex items-center space-x-3 px-4 py-2.5 rounded-2xl text-xs text-gray-400 hover:bg-white/5 hover:text-gray-200">
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </Link>
          <button onClick={logout} className="flex items-center space-x-3 px-4 py-2.5 rounded-2xl text-xs text-rose-400/80 hover:bg-rose-500/5 hover:text-rose-400">
            <LogOut className="w-3.5 h-3.5" />
            <span>Leave Sanctuary</span>
          </button>
        </div>
      </div>
    </aside>
  );
};