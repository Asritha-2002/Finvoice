/**
 * Service Content Renderer Component
 * Renders dynamic service content sections
 */

const ServiceContentRenderer = ({ sections }) => {
  if (!sections || sections.length === 0) return null;

  const renderHeading = (level, content, key) => {
    const classes = {
      1: 'text-4xl font-bold mb-4',
      2: 'text-3xl font-semibold mb-3',
      3: 'text-2xl font-semibold mb-2',
      4: 'text-xl font-medium mb-2',
      5: 'text-lg font-medium mb-2',
    };
    const Tag = `h${level}`;
    return <Tag key={key} className={classes[level] || classes[1]}>{content}</Tag>;
  };

  const renderImage = (section, key) => {
    const positionClasses = {
      left: 'mr-4',
      right: 'ml-4',
      center: 'mx-auto',
    };

    return (
      <div
        key={key}
        className={`flex ${
          section.position === 'center'
            ? 'justify-center'
            : section.position === 'right'
            ? 'justify-end'
            : 'justify-start'
        }`}
      >
        <img
          src={section.url}
          alt={section.content || 'Service image'}
          className={`max-w-full rounded-lg shadow-md ${
            positionClasses[section.position] || ''
          }`}
        />
      </div>
    );
  };

  const renderImageText = (section, key) => {
    const isImageLeft = section.position === 'left';

    return (
      <div
        key={key}
        className={`flex flex-col md:flex-row items-center gap-4 mb-6 ${
          isImageLeft ? '' : 'flex-row-reverse'
        }`}
      >
        {section.imageUrl && (
          <img
            src={section.imageUrl}
            alt={section.text?.substring(0, 30) || 'Image'}
            className="w-full md:w-1/2 rounded-lg shadow-md"
          />
        )}
        <p className="flex-1 text-lg">{section.text}</p>
      </div>
    );
  };

  const renderPortfolio = (section, key) => {
    const items = section.items || [];

    return (
      <div key={key} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {items.map((item, index) => (
          <div
            key={index}
            className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-48 object-cover rounded-md mb-3"
              />
            )}
            <h4 className="font-semibold">{item.title}</h4>
            <p className="text-gray-500 text-sm">{item.description}</p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="prose prose-lg max-w-none">
      {sections.map((section, index) => {
        const key = `section-${index}`;

        switch (section.type) {
          case 'heading':
            return renderHeading(section.level || 1, section.content, key);
          case 'paragraph':
            return (
              <p key={key} className="mb-4 text-lg">
                {section.content}
              </p>
            );
          case 'span':
            return (
              <span key={key} className="text-muted-foreground">
                {section.content}
              </span>
            );
          case 'image':
            return renderImage(section, key);
          case 'imageText':
            return renderImageText(section, key);
          case 'portfolio':
            return renderPortfolio(section, key);
          case 'list':
            return (
              <ul key={key} className="list-disc list-inside mb-4">
                {(section.items || []).map((item, idx) => (
                  <li key={idx} className="text-lg">
                    {item}
                  </li>
                ))}
              </ul>
            );
          case 'quote':
            return (
              <blockquote
                key={key}
                className="border-l-4 border-blue-600 pl-4 italic text-gray-500 mb-4"
              >
                {section.content}
              </blockquote>
            );
          default:
            return null;
        }
      })}
    </div>
  );
};

export default ServiceContentRenderer;
