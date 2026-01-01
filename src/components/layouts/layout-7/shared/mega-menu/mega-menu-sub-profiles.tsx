import { Link } from 'react-router-dom';
import { type MenuConfig } from '@/config/types';

export function MegaMenuSubProfiles({ items }: { items: MenuConfig }) {
  const section = items.find((i) => i.title === 'Profiles');
  const columns = section?.children ?? [];
  return (
    <div className="grid grid-cols-2 gap-6 p-6 min-w-80">
      {columns.map((col, idx) => (
        <div key={idx} className="flex flex-col gap-2">
          {(col.children ?? []).map((item, jdx) => (
            <Link key={jdx} to={item.path || '#'} className="text-sm">
              {item.title}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
