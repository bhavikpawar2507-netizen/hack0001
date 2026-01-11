import React from 'react';
import { LogOut, Twitter, Github, Linkedin } from 'lucide-react';

const UserMenu = ({ user, onLogout }) => {
  return (
    <div className="user-menu">
      <div className="user-info">
        <span className="user-name">{user.name}</span>
        <span className="user-email">{user.email}</span>
      </div>
      <div className="social-links">
        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><Twitter size={20} /></a>
        <a href="https://github.com" target="_blank" rel="noopener noreferrer"><Github size={20} /></a>
        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><Linkedin size={20} /></a>
      </div>
      <button onClick={onLogout} className="logout-btn-menu">
        <LogOut size={16} />
        <span>Logout</span>
      </button>
    </div>
  );
};

export default UserMenu;
