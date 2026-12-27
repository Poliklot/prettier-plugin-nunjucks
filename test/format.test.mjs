import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import prettier from 'prettier';
import nunjucks from 'nunjucks';
import * as plugin from '../dist/plugin.js';

async function format(source, options = {}) {
  return prettier.format(source, {
    parser: 'nunjucks',
    plugins: [plugin],
    printWidth: 80,
    tabWidth: 2,
    ...options,
  });
}

describe('prettier-plugin-nunjucks formatting', () => {
  const issue32Text =
    'Lorem ipsum dolor sit amet consectetur adipisicing elit. Eum laborum quis commodi quia adipisci voluptates, labore, repellat provident inventore excepturi consequatur quos rerum sunt ipsa nostrum, voluptatum molestias corrupti temporibus!';

  it('wraps the paragraph from issue #32 exactly like the HTML printer', async () => {
    const source = `<p>\n  ${issue32Text}\n</p>`;
    const options = { printWidth: 120 };
    const output = await format(source, options);
    assert.equal(output, `<p>
  Lorem ipsum dolor sit amet consectetur adipisicing elit. Eum laborum quis commodi quia adipisci voluptates, labore,
  repellat provident inventore excepturi consequatur quos rerum sunt ipsa nostrum, voluptatum molestias corrupti
  temporibus!
</p>\n`);
    assert.equal(output, await prettier.format(source, { parser: 'html', ...options }));
    assert.equal(await format(output, options), output);
  });

  for (const printWidth of [40, 80, 120]) {
    for (const indentation of [{ tabWidth: 2 }, { tabWidth: 4 }, { tabWidth: 4, useTabs: true }]) {
      it(`wraps nested HTML text at width ${printWidth} with ${JSON.stringify(indentation)}`, async () => {
        const source = `<main><section><p>${issue32Text}</p></section></main>`;
        const options = { printWidth, ...indentation };
        const output = await format(source, options);
        assert.equal(output, await prettier.format(source, { parser: 'html', ...options }));
        assert.equal(await format(output, options), output);
      });
    }
  }

  it('keeps short text inline and wraps HTML independently of proseWrap', async () => {
    assert.equal(await format('<p>Hello world.</p>'), '<p>Hello world.</p>\n');
    const source = `<p>${issue32Text}</p>`;
    for (const proseWrap of ['always', 'never', 'preserve']) {
      for (const htmlWhitespaceSensitivity of ['css', 'ignore']) {
        const options = { printWidth: 120, proseWrap, htmlWhitespaceSensitivity };
        const output = await format(source, options);
        assert.equal(output, await prettier.format(source, { parser: 'html', ...options }));
        assert.equal(await format(output, options), output);
      }
    }
  });

  it('wraps text around variables without separating glued words or punctuation', async () => {
    const source = `<p>Hello {{name}}, welcome to the ${issue32Text} prefix{{suffix}}!</p>`;
    const options = { printWidth: 60 };
    const output = await format(source, options);
    assert.equal(output.includes('{{ name }},'), true);
    assert.equal(output.includes('prefix{{ suffix }}!'), true);
    assert.equal(output.trimEnd().split('\n').every((line) => line.length <= options.printWidth), true);
    const renderText = (template) => nunjucks.renderString(template, { name: 'Lasse', suffix: 'tail' })
      .replace(/<\/?p>/g, '').replace(/\s+/g, ' ').trim();
    assert.equal(renderText(output), renderText(source));
    assert.equal(await format(output, options), output);
  });

  it('does not add boundary spaces while wrapping inline template content', async () => {
    const source = `<a>prefix{{suffix}} ${issue32Text} tail!</a>`;
    const options = { printWidth: 60 };
    const output = await format(source, options);
    assert.equal(output.startsWith('<a>prefix{{ suffix }} '), true);
    assert.equal(output.trimEnd().endsWith('tail!</a>'), true);
    assert.equal(output.trimEnd().split('\n').every((line) => line.length <= options.printWidth), true);
    assert.equal(await format(output, options), output);
  });

  it('preserves spaces after punctuation when a fill separator becomes a newline', async () => {
    const source = '<span class="label">{{ category }}: {{ title | safe }}</span>';
    const renderText = (template) => {
      const rendered = nunjucks.renderString(template, { category: 'News', title: 'Title' });
      return rendered.slice(rendered.indexOf('>') + 1, rendered.lastIndexOf('</span>'))
        .replace(/\s+/g, ' ').trim();
    };
    for (const printWidth of [30, 40, 60]) {
      const options = { printWidth };
      const output = await format(source, options);
      assert.equal(renderText(output), 'News: Title');
      assert.equal(await format(output, options), output);
    }
  });

  it('does not split unbreakable words or non-breaking-space entities', async () => {
    const longWord = 'x'.repeat(100);
    const output = await format(`<p>Before ${longWord} two&nbsp;words after</p>`, { printWidth: 30 });
    assert.equal(output.includes(longWord), true);
    assert.equal(output.includes('two&nbsp;words'), true);
    assert.equal(await format(output, { printWidth: 30 }), output);
  });

  it('preserves whitespace-sensitive text and raw blocks regardless of printWidth', async () => {
    for (const tag of ['pre', 'textarea']) {
      const source = `<${tag}>  ${issue32Text}\n    second   line\n</${tag}>`;
      assert.equal(await format(source, { printWidth: 40 }), `${source}\n`);
    }
    const source = `{% raw %}<p>${issue32Text}</p>{% endraw %}`;
    assert.equal(await format(source, { printWidth: 40 }), `${source}\n`);
  });

  it('keeps adjacent standalone blocks separated', async () => {
    const source = `{% if page_obj.number > 2 %}
<li class="page-item">
  <a class="page-link" href="?page=1">1</a>
</li>
{% endif %}

{% if page_obj.number > 1 %}
<li class="page-item">
  <a class="page-link" href="?page={{ page_obj.previous_page_number }}">{{ page_obj.previous_page_number }}</a>
</li>
{% endif %}`;

    const output = await format(source);
    assert.equal(output.includes('{% endif %} {% if page_obj.number > 1 %}'), false);
    assert.equal(output.includes('{% endif %}\n\n{% if page_obj.number > 1 %}'), true);
  });

  it('formats variables, comments, and simple statement tags', async () => {
    const output = await format('<p>{{user.name}}</p>{#hello#}{% include "card.njk" %}');
    assert.equal(output.includes('<p>{{ user.name }}</p>'), true);
    assert.equal(output.includes('{# hello #}'), true);
    assert.equal(output.includes('{% include "card.njk" %}'), true);
  });

  it('formats nested if and for blocks', async () => {
    const source = `{% if users %}<ul>{% for user in users %}<li>{{user.name}}</li>{% endfor %}</ul>{% else %}<p>No users.</p>{% endif %}`;
    const output = await format(source);

    assert.equal(output.includes('{% if users %}'), true);
    assert.equal(output.includes('{% for user in users %}'), true);
    assert.equal(output.includes('<li>'), true);
    assert.equal(output.includes('{{ user.name }}'), true);
    assert.equal(output.includes('</li>'), true);
    assert.equal(output.includes('{% else %}'), true);
    assert.equal(output.includes('{% endif %}'), true);
    assert.equal(await format(output), output);
  });

  // Reduced from the two GOV.UK fixtures in #27. A lost block boundary
  // changes the indentation of either the closing tag or the HTML body.
  for (const [fixture, source] of [
    ['date-input', `<main>
{%- if (show and active) %}
  {% set v = "yes" %}
{% endif -%}
{{v}}
</main>
`],
    ['showExamples', `{% for item in items %}
  {% if (item == "a") or (show) %}
    <div>
      {{item}}
    </div>
  {% endif %}
{% endfor %}
`],
  ]) {
    it(`keeps wrapped conditions stable in ${fixture} (#27)`, async () => {
      const options = { printWidth: 16 };
      const once = await format(source, options);
      const twice = await format(once, options);
      assert.equal(twice, once);
      assert.equal(await format(twice, options), once);
      assert.match(once, /if \(\n/);
      for (const show of [true, false]) {
        const data = { show, active: true, items: ['a', 'b'] };
        assert.equal(nunjucks.renderString(once, data), nunjucks.renderString(source, data));
      }
    });
  }

  it('preserves elif and elseif branch keywords', async () => {
    const elifOutput = await format('{% if users %}<p>Users</p>{% elif archived %}<p>Archived</p>{% else %}<p>None</p>{% endif %}');
    assert.equal(elifOutput.includes('{% elif archived %}'), true);

    const elseifOutput = await format('{% if users %}<p>Users</p>{% elseif archived %}<p>Archived</p>{% endif %}');
    assert.equal(elseifOutput.includes('{% elseif archived %}'), true);
  });

  it('formats statement tags inside attributes', async () => {
    const source = '<a class="btn {% if active %}btn--active{% endif %}" href="{{ url }}">{{user.name}}</a>';
    const output = await format(source);

    assert.equal(output.includes('{% if active %}'), true);
    assert.equal(output.includes('btn--active'), true);
    assert.equal(output.includes('{% endif %}'), true);
    assert.equal(output.includes('{{ user.name }}'), true);
  });

  it('keeps long static class attributes on one line when configured', async () => {
    const source =
      '<div class="container m-auto flex items-center justify-between gap-2 rounded-2xl bg-white px-8 py-4 shadow-md dark:bg-stone-900"></div>';
    const defaultOutput = await format(source);
    const output = await format(source, { classAttributeLayout: 'single-line' });

    assert.equal(defaultOutput.includes('class="\n'), true);
    assert.equal(
      output,
      `<div
  class="container m-auto flex items-center justify-between gap-2 rounded-2xl bg-white px-8 py-4 shadow-md dark:bg-stone-900"
></div>
`,
    );
    assert.equal(await format(output, { classAttributeLayout: 'single-line' }), output);
  });

  it('compacts conditional classes without changing whitespace-control semantics', async () => {
    const source =
      '<div class="govuk-fieldset {%- if params.classes %} {{ params.classes }}{% endif %}"></div>';
    const output = await format(source, { classAttributeLayout: 'single-line' });

    assert.equal(
      output,
      `<div
  class="govuk-fieldset {%- if params.classes %} {{ params.classes }}{% endif %}"
></div>
`,
    );
    assert.equal(await format(output, { classAttributeLayout: 'single-line' }), output);
  });

  it('keeps dynamic class fragments glued and honors singleQuote', async () => {
    const source = '<div class="bg-{{color}} {% if large %}size-{{size}}{% endif %}"></div>';
    const options = { classAttributeLayout: 'single-line', singleQuote: true };
    const output = await format(source, options);

    assert.equal(
      output,
      `<div
  class='bg-{{ color }} {% if large %}size-{{ size }}{% endif %}'
></div>
`,
    );
    assert.equal(await format(output, options), output);
  });

  it('formats asyncEach and asyncAll blocks', async () => {
    const each = await format('{% asyncEach item in items %}<span>{{item.id}}</span>{% endeach %}');
    assert.equal(each.includes('{% asyncEach item in items %}'), true);
    assert.equal(each.includes('{% endeach %}'), true);

    const all = await format('{% asyncAll item in items %}<span>{{item.id}}</span>{% endall %}');
    assert.equal(all.includes('{% asyncAll item in items %}'), true);
    assert.equal(all.includes('{% endall %}'), true);
  });

  it('preserves raw and verbatim blocks', async () => {
    const output = await format('{% raw %}<div>{{ untouched }}</div>{% endraw %}\n{% verbatim %}{{ also_untouched }}{% endverbatim %}');
    assert.equal(output.includes('{% raw %}<div>{{ untouched }}</div>{% endraw %}'), true);
    assert.equal(output.includes('{% verbatim %}{{ also_untouched }}{% endverbatim %}'), true);
  });

  it('formats block, macro, set, filter, and call block forms', async () => {
    const source = `{% block content %}<main>{{body}}</main>{% endblock %}
{% macro field(name, value='') %}<input name="{{name}}" value="{{value}}">{% endmacro %}
{% set modal %}<div>{{content}}</div>{% endset %}
{% filter title %}hello world{% endfilter %}
{% call render_panel('x') %}<p>{{body}}</p>{% endcall %}`;
    const output = await format(source);

    assert.equal(output.includes('{% block content %}'), true);
    assert.equal(output.includes('{% endblock %}'), true);
    assert.equal(output.includes("{% macro field(name, value='') %}"), true);
    assert.equal(output.includes('{% endmacro %}'), true);
    assert.equal(output.includes('{% set modal %}'), true);
    assert.equal(output.includes('{% endset %}'), true);
    assert.equal(output.includes('{% filter title %}'), true);
    assert.equal(output.includes('{% endfilter %}'), true);
    assert.equal(output.includes("{% call render_panel('x') %}"), true);
    assert.equal(output.includes('{% endcall %}'), true);
  });


  it('keeps whitespace-control class blocks expanded and idempotent', async () => {
    const source = '<fieldset class="govuk-fieldset {%- if params.classes %} {{ params.classes }}{% endif %}"></fieldset>';
    const output = await format(source, { printWidth: 100 });

    assert.equal(output.includes('{%- if params.classes %}'), true);
    assert.equal(output.includes('{{ params.classes }}'), true);
    assert.equal(output.includes('{% endif %}'), true);
    assert.equal(output.includes('{%- if params.classes %}{{ params.classes }}{% endif %}'), false);
    assert.equal(await format(output, { printWidth: 100 }), output);
  });

  it('formats large Nunjucks macro calls with object and array literals', async () => {
    const source = `{{ render_product_price_block({                       
        title: "Текстиль",
        images: [
          "one.webp",
          "two.webp"
        ],
        imageSettings: [
          {
             hitboxViewBox: "0 0 230 425",
            z: 2
          }
        ],
        backgroundFlow: true
      }) }}`;
    const output = await format(source, { printWidth: 100 });

    assert.equal(output.includes('{{ render_product_price_block({                       '), false);
    assert.equal(output.includes('images: ['), true);
    assert.equal(output.includes('imageSettings: ['), true);
    assert.equal(output.includes('  hitboxViewBox: "0 0 230 425",'), true);
    assert.equal(output.includes('{{ render_product_price_block({\n  title: "Текстиль",'), true);
    assert.equal(output.includes('}) }}'), true);
    assert.equal(await format(output, { printWidth: 100 }), output);
  });

  it('does not leave the closing angle alone when a tag with attributes breaks', async () => {
    const source = '<div class="vertical-sections-slider swiper" data-vertical-sections-slider></div>';
    const output = await format(source, { printWidth: 80 });

    assert.equal(output.includes('data-vertical-sections-slider\n>'), true);
    assert.equal(output.includes('<div class="vertical-sections-slider swiper" data-vertical-sections-slider\n>'), false);
    assert.equal(await format(output, { printWidth: 80 }), output);
  });

  it('keeps multiline Nunjucks variable calls inline with their delimiters', async () => {
    const source = `<div class="slide">
{{ render_product_price_block({                       
        title: "Текстиль",
        images: [
          "one.webp",
          "two.webp"
        ]
      }) }}
</div>`;
    const output = await format(source, { printWidth: 100 });

    assert.equal(output.includes('  {{ render_product_price_block({\n    title: "Текстиль",'), true);
    assert.equal(output.includes('    images: [\n      "one.webp",'), true);
    assert.equal(output.includes('  }) }}'), true);
    assert.equal(output.includes('  {{\n'), false);
    assert.equal(await format(output, { printWidth: 100 }), output);
  });

  it('supports custom Nunjucks block and fork tags', async () => {
    const source = `{% remote "/stuff" %}
  This content will be replaced with the content from /stuff
      {% error %}
            There was an error fetching /stuff
          {% endremote %}`;
    const output = await format(source, { blockTags: ['remote'], forkTags: ['error'] });

    // Custom blocks may produce text: branch indentation is not disposable.
    assert.equal(output, source + '\n');
    assert.equal(await format(output, { blockTags: ['remote'], forkTags: ['error'] }), output);
  });

  it('registers the legacy .nunj extension alias', () => {
    assert.equal(plugin.languages[0].extensions.includes('.nunj'), true);
  });

  it('keeps Nunjucks assignment and filter expressions readable', async () => {
    const source = '{% set items = [1, 2, 3] %}{{ items | join(", ") }}';
    const output = await format(source);

    assert.equal(output.includes('{% set items = [1, 2, 3] %}'), true);
    assert.equal(output.includes('{{ items | join(", ") }}'), true);
    assert.equal(await format(output), output);
  });

  it('keeps long Nunjucks set logical chains readable', async () => {
    const source = `{% set has_scene_styles = scene_width
    or scene_height
    or scene_scale
    or scene_small_desktop_scale
    or scene_laptop_scale
    or scene_tablet_scale
    or scene_mobile_scale
    or scene_origin_x
    or scene_origin_y
  %}`;
    const output = await format(source);

    assert.equal(
      output,
      `{% set has_scene_styles = scene_width
  or scene_height
  or scene_scale
  or scene_small_desktop_scale
  or scene_laptop_scale
  or scene_tablet_scale
  or scene_mobile_scale
  or scene_origin_x
  or scene_origin_y
%}
`,
    );
    assert.equal(output.includes('scene_width or scene_height or scene_scale'), false);
    assert.equal(await format(output), output);
  });

  it('keeps single statement tags as statement tags', async () => {
    const output = await format('{% extends "base.njk" %}{% set username = "joe" %}<p>{{ username }}</p>');
    assert.equal(output.includes('{% extends "base.njk" %}'), true);
    assert.equal(output.includes('{% set username = "joe" %}'), true);
  });

  it('preserves leading frontmatter exactly while formatting the template body', async () => {
    const source = `---
title:  My Page
tags:
  - zeta
  - alpha
---

<div>{{user.name}}</div>
`;
    const output = await format(source);

    assert.equal(
      output,
      `---
title:  My Page
tags:
  - zeta
  - alpha
---

<div>{{ user.name }}</div>
`,
    );
    assert.equal(await format(output), output);
  });

  it('preserves explicit-language frontmatter fences exactly', async () => {
    const source = `---toml
title = "Home"
draft = true
---
{{user.name}}
`;
    const output = await format(source);

    assert.equal(
      output,
      `---toml
title = "Home"
draft = true
---
{{ user.name }}
`,
    );
    assert.equal(await format(output), output);
  });

  it('requires YAML frontmatter fences to occupy complete lines', async () => {
    const source = `---
---oops: value
+++oops: value
...oops: value
title: "{{ page.title }}"
---
<div>{{user.name}}</div>
`;
    const output = await format(source);

    assert.equal(
      output,
      `---
---oops: value
+++oops: value
...oops: value
title: "{{ page.title }}"
---
<div>{{ user.name }}</div>
`,
    );
    assert.equal(await format(output), output);
  });

  it('supports TOML frontmatter fences without accepting delimiter prefixes', async () => {
    const source = ['+++', 'title = "Home"', '+++oops', '+++  ', '{{user.name}}', ''].join('\n');
    const output = await format(source);

    assert.equal(
      output,
      ['+++', 'title = "Home"', '+++oops', '+++', '{{ user.name }}', ''].join('\n'),
    );
    assert.equal(await format(output), output);
  });

  it('supports the YAML document-end frontmatter fence', async () => {
    const source = ['---yml', 'title: Home', '...oops: value', '...  ', '{{user.name}}', ''].join('\n');
    const output = await format(source);

    assert.equal(
      output,
      ['---yml', 'title: Home', '...oops: value', '...', '{{ user.name }}', ''].join('\n'),
    );
    assert.equal(await format(output), output);
  });
});
