import ContentManager from '../../features/admin/ContentManager';
import { NEWS_CATEGORIES } from '../../features/content';
import { AdminPageHeader } from '../../ui';

export default function AdminUpdates() {
  return (
    <>
      <AdminPageHeader title="UPDATES" sub="Write and publish league updates. They show on Home and the Updates page as soon as they are saved." />
      <ContentManager
        collection="news"
        singular="update"
        defaults={{ date: new Date().toISOString().slice(0, 10), category: 'Recaps' }}
        fields={[
          { key: 'title', label: 'Headline', required: true },
          { key: 'category', label: 'Category', type: 'select', options: NEWS_CATEGORIES },
          { key: 'date', label: 'Date', type: 'date', required: true },
          { key: 'summary', label: 'Standfirst', type: 'textarea', required: true },
          { key: 'body', label: 'Story', type: 'textarea' },
          { key: 'imageUrl', label: 'Cover photo URL', type: 'url' },
          { key: 'featured', label: 'Feature this update', type: 'checkbox' },
        ]}
        titleOf={n => String(n.title)}
        subOf={n => `${String(n.category)} · ${String(n.date)}${n.featured ? ' · featured' : ''}`}
      />
    </>
  );
}
