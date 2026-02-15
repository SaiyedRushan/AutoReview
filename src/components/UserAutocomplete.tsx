'use client';

import { useState, useRef, useEffect } from 'react';
import { ShortcutUser } from '@/types/shortcut';

interface UserAutocompleteProps {
  users: ShortcutUser[];
  selectedUsers: string[];
  onSelectionChange: (userIds: string[]) => void;
  loading?: boolean;
}

export default function UserAutocomplete({
  users,
  selectedUsers,
  onSelectionChange,
  loading = false,
}: UserAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredUsers = users.filter(
    (user) =>
      !selectedUsers.includes(user.id) &&
      (user.profile.name.toLowerCase().includes(query.toLowerCase()) ||
        user.profile.mention_name.toLowerCase().includes(query.toLowerCase()))
  );

  const selectedUserObjects = users.filter((u) => selectedUsers.includes(u.id));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  const handleSelect = (userId: string) => {
    onSelectionChange([...selectedUsers, userId]);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleRemove = (userId: string) => {
    onSelectionChange(selectedUsers.filter((id) => id !== userId));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, filteredUsers.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && filteredUsers.length > 0) {
      e.preventDefault();
      handleSelect(filteredUsers[highlightedIndex].id);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'Backspace' && query === '' && selectedUsers.length > 0) {
      handleRemove(selectedUsers[selectedUsers.length - 1]);
    }
  };

  if (loading) {
    return <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-12 rounded-md"></div>;
  }

  return (
    <div ref={dropdownRef} className="relative">
      {/* Selected Tags & Input */}
      <div
        className="flex flex-wrap gap-2 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 min-h-[44px] cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {selectedUserObjects.map((user) => (
          <span
            key={user.id}
            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 rounded-md text-sm"
          >
            {user.profile.name}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove(user.id);
              }}
              className="hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-0.5"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedUsers.length === 0 ? 'Search team members...' : ''}
          className="flex-1 min-w-[150px] outline-none bg-transparent text-sm"
        />
      </div>

      {/* Dropdown */}
      {isOpen && filteredUsers.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {filteredUsers.slice(0, 50).map((user, index) => (
            <button
              key={user.id}
              type="button"
              onClick={() => handleSelect(user.id)}
              className={`w-full text-left px-3 py-2 flex items-center gap-2 ${
                index === highlightedIndex
                  ? 'bg-blue-50 dark:bg-blue-900/30'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <span className="font-medium">{user.profile.name}</span>
              <span className="text-gray-500 text-sm">@{user.profile.mention_name}</span>
            </button>
          ))}
          {filteredUsers.length > 50 && (
            <div className="px-3 py-2 text-sm text-gray-500 text-center">
              Type to filter {filteredUsers.length - 50} more results...
            </div>
          )}
        </div>
      )}

      {isOpen && query && filteredUsers.length === 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg p-3 text-center text-gray-500">
          No users found
        </div>
      )}
    </div>
  );
}

