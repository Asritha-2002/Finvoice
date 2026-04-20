/**
 * Service Content Editor Component
 * Build service page content with headings, paragraphs, images, etc.
 */

import { useState } from 'react';
import { Plus, Trash2, GripVertical, Save } from 'lucide-react';

const ServiceContentEditor = ({ initialSections = [], onSave }) => {
  const [sections, setSections] = useState(initialSections);

  const addSection = (type) => {
    const newSection = {
      type,
      content: '',
      level: type === 'heading' ? 2 : undefined,
      url: type === 'image' ? '' : undefined,
      imageUrl: type === 'imageText' ? '' : undefined,
      text: type === 'imageText' ? '' : undefined,
      position: 'left',
      items: type === 'portfolio' ? [] : undefined
    };
    setSections([...sections, newSection]);
  };

  const updateSection = (index, updates) => {
    setSections(sections.map((s, i) => i === index ? { ...s, ...updates } : s));
  };

  const removeSection = (index) => {
    setSections(sections.filter((_, i) => index !== i));
  };

  const handleSave = () => {
    onSave(sections);
  };

  return (
    <div>
      {/* Section Type Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => addSection('heading')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> Heading
        </button>
        <button
          type="button"
          onClick={() => addSection('paragraph')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> Paragraph
        </button>
        <button
          type="button"
          onClick={() => addSection('span')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> Span
        </button>
        <button
          type="button"
          onClick={() => addSection('image')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> Image
        </button>
        <button
          type="button"
          onClick={() => addSection('imageText')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> Image + Text
        </button>
        <button
          type="button"
          onClick={() => addSection('portfolio')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> Portfolio
        </button>
        <button
          type="button"
          onClick={() => addSection('list')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> List
        </button>
        <button
          type="button"
          onClick={() => addSection('quote')}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-lg hover:bg-gray-50 text-sm"
        >
          <Plus className="h-4 w-4" /> Quote
        </button>
      </div>

      {/* Section List */}
      <div className="space-y-4 mb-6">
        {sections.map((section, index) => (
          <div key={index} className="bg-white border rounded-lg p-4">
            <div className="flex items-start gap-4">
              <GripVertical className="h-5 w-5 text-gray-400 cursor-move mt-2" />
              <div className="flex-1 space-y-3">
                {/* Type Badge */}
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full capitalize">
                  {section.type}
                </span>

                {/* Heading */}
                {section.type === 'heading' && (
                  <div className="flex gap-4">
                    <div className="w-32">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Level</label>
                      <select
                        value={section.level?.toString() || '2'}
                        onChange={(e) => updateSection(index, { level: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border rounded-lg"
                      >
                        <option value="1">H1</option>
                        <option value="2">H2</option>
                        <option value="3">H3</option>
                        <option value="4">H4</option>
                        <option value="5">H5</option>
                      </select>
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Content</label>
                      <input
                        type="text"
                        value={section.content}
                        onChange={(e) => updateSection(index, { content: e.target.value })}
                        placeholder="Heading text"
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {/* Paragraph */}
                {section.type === 'paragraph' && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Content</label>
                    <textarea
                      value={section.content}
                      onChange={(e) => updateSection(index, { content: e.target.value })}
                      placeholder="Paragraph text"
                      rows={3}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                )}

                {/* Span */}
                {section.type === 'span' && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Content</label>
                    <input
                      type="text"
                      value={section.content}
                      onChange={(e) => updateSection(index, { content: e.target.value })}
                      placeholder="Small text"
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                )}

                {/* Image */}
                {section.type === 'image' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Image URL</label>
                      <input
                        type="text"
                        value={section.url}
                        onChange={(e) => updateSection(index, { url: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Position</label>
                      <select
                        value={section.position || 'left'}
                        onChange={(e) => updateSection(index, { position: e.target.value })}
                        className="px-3 py-2 border rounded-lg"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                    {section.url && (
                      <img src={section.url} alt="Preview" className="max-w-xs rounded-lg border" />
                    )}
                  </div>
                )}

                {/* Image + Text */}
                {section.type === 'imageText' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Image URL</label>
                      <input
                        type="text"
                        value={section.imageUrl}
                        onChange={(e) => updateSection(index, { imageUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Text</label>
                      <textarea
                        value={section.text}
                        onChange={(e) => updateSection(index, { text: e.target.value })}
                        placeholder="Text content"
                        rows={2}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {/* Portfolio */}
                {section.type === 'portfolio' && (
                  <div>
                    <p className="text-sm text-gray-500">Portfolio items (coming soon)</p>
                  </div>
                )}

                {/* List */}
                {section.type === 'list' && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">List Items (one per line)</label>
                    <textarea
                      value={(section.items || []).join('\n')}
                      onChange={(e) => updateSection(index, { items: e.target.value.split('\n').filter(i => i.trim()) })}
                      placeholder="Item 1&#10;Item 2&#10;Item 3"
                      rows={4}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                )}

                {/* Quote */}
                {section.type === 'quote' && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Quote Content</label>
                    <textarea
                      value={section.content}
                      onChange={(e) => updateSection(index, { content: e.target.value })}
                      placeholder="Quote text"
                      rows={2}
                      className="w-full px-3 py-2 border rounded-lg italic"
                    />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeSection(index)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Save className="h-4 w-4" /> Save Content
        </button>
      </div>
    </div>
  );
};

export default ServiceContentEditor;