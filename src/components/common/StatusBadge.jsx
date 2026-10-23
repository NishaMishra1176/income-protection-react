import React from 'react';
import { getStatusBadgeClass } from '../../utils/formatters';

export const StatusBadge = ({ status, size = 'md' }) => {
  const badgeClass = getStatusBadgeClass(status);
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${sizeClass} ${badgeClass}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      <span>{status || 'Unknown'}</span>
    </span>
  );
};

export default StatusBadge;
