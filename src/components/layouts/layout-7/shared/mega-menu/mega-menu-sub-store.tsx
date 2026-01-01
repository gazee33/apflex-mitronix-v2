import { Link } from 'react-router-dom';
import { type MenuConfig } from '@/config/types';

export function MegaMenuSubStore({ items }: { items: MenuConfig }) {
  const storeRoot = items.find((i) => (i.title || '').startsWith('Store'));
  const groups = storeRoot?.children ?? [];
  return (
    <div className="grid grid-cols-2 gap-6 p-6 min-w-80">
      {groups.map((group, idx) => (
        <div key={idx} className="flex flex-col gap-2">
          {(group.children ?? []).flatMap((sub, jdx) =>
            (sub.children ?? []).map((item, kdx) => (
              <Link
                key={`${jdx}-${kdx}`}
                to={item.path || '#'}
                className="text-sm"
              >
                {item.title}
              </Link>
            )),
          )}
        </div>
      ))}
    </div>
  );
}
