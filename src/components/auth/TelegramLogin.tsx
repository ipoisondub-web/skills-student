"use client";

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

declare global {
  interface Window {
    onTelegramAuth: (user: any) => void;
  }
}

export function TelegramLogin() {
  useEffect(() => {
    // Скрипт Telegram Login Widget
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || '');
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.setAttribute('data-request-access', 'write');
    document.getElementById('telegram-login-container')?.appendChild(script);

    window.onTelegramAuth = async (user) => {
      console.log('Telegram user:', user);
      // Сохраняем пользователя в Supabase
      const { data, error } = await supabase
        .from('users')
        .upsert({
          tg_id: user.id,
          tg_username: user.username,
          name: `${user.first_name} ${user.last_name || ''}`.trim(),
          avatar_url: user.photo_url,
          auth_date: new Date().toISOString(),
        })
        .select();
      if (error) {
        console.error('Ошибка сохранения пользователя:', error);
      } else {
        alert(`Добро пожаловать, ${user.first_name}!`);
        // Перенаправление или обновление состояния
        window.location.reload();
      }
    };
  }, []);

  return <div id="telegram-login-container"></div>;
}
