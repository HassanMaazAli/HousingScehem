
import { useState } from 'react';

export default function NotificationBell({ notifications = [] }) {
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className="notification-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        ♧

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <strong>Notifications</strong>
            <span>{unreadCount} unread</span>
          </div>

          {notifications.length > 0 ? (
            <div className="notification-list">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-item ${
                    notification.read ? '' : 'unread'
                  }`}
                >
                  <strong>{notification.title}</strong>
                  <p>{notification.message}</p>
                  {notification.date && (
                    <small>{notification.date}</small>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="notification-empty">
              <span>♧</span>
              <p>No notifications yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
