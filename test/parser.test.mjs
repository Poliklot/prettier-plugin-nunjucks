import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parse } from '../dist/parser.js';

describe('nunjucks parser', () => {
  it('parses variables, statement tags, and comments in HTML attributes and children', () => {
    const ast = parse('<a href="{{ url }}" class="btn {% if active %}active{% endif %}">{# c #}{{ label }}</a>');
    const element = ast.body[0];

    assert.equal(element.type, 'ElementNode');
    assert.equal(element.tag, 'a');
    assert.equal(element.attributes[0].name, 'href');
    assert.equal(element.attributes[0].value.parts[0].type, 'MustacheStatement');
    assert.equal(element.attributes[0].value.parts[0].path, 'url');
    assert.equal(element.attributes[0].value.parts[0].triple, false);
    assert.equal(element.attributes[1].name, 'class');
    assert.equal(element.children[0].type, 'CommentStatement');
    assert.equal(element.children[1].type, 'MustacheStatement');
    assert.equal(element.children[1].path, 'label');
  });

  it('parses if, elif, else, and endif as one block', () => {
    const ast = parse('{% if ok %}<p>ok</p>{% elif maybe %}<p>maybe</p>{% else %}<p>no</p>{% endif %}');
    const block = ast.body[0];

    assert.equal(block.type, 'BlockStatement');
    assert.equal(block.path, 'if');
    assert.deepEqual(block.params, ['ok']);
    assert.equal(block.inverseChain[0].type, 'ElseBranch');
    assert.equal(block.inverseChain[0].branchKeyword, 'elif');
    assert.equal(block.inverseChain[0].path, 'maybe');
    assert.equal(block.inverse.body[0].type, 'ElementNode');
    assert.equal(block.inverse.body[0].tag, 'p');
  });

  it('recovers compact conditions without changing variable calls (#27)', () => {
    const ast = parse('{%- if(a) %}A{% elif(b) %}B{% elseif(c) %}C{% endif -%}{{ if(x) }}');
    const [block, call] = ast.body;
    assert.equal(block.type, 'BlockStatement');
    assert.equal(block.path, 'if');
    assert.equal(block.rawExpression, 'if (a)');
    assert.deepEqual(block.inverseChain.map(branch => branch.rawExpression), ['(b)', '(c)']);
    assert.equal(block.trimOpen, true);
    assert.equal(block.closeTrimClose, true);
    assert.equal(call.rawExpression, 'if(x)');
  });

  it('parses leading frontmatter as a dedicated node', () => {
    const ast = parse('---toml\ntitle = "Home"\n---\n<p>{{ user }}</p>');
    const frontmatter = ast.body[0];
    const element = ast.body[1];

    assert.equal(frontmatter.type, 'FrontmatterNode');
    assert.equal(frontmatter.language, 'toml');
    assert.equal(frontmatter.explicitLanguage, 'toml');
    assert.equal(frontmatter.startDelimiter, '---');
    assert.equal(frontmatter.endDelimiter, '---');
    assert.equal(frontmatter.raw, '---toml\ntitle = "Home"\n---');
    assert.equal(Object.hasOwn(frontmatter, 'end'), false);
    assert.equal(element.type, 'ElementNode');
  });

  it('does not recognize a closing frontmatter delimiter with same-line content', () => {
    const ast = parse('---\ntitle: Home\n---<p>{{ user }}</p>');

    assert.notEqual(ast.body[0].type, 'FrontmatterNode');
  });

  it('records TOML and YAML document-end fences including trailing whitespace', () => {
    const toml = parse('+++\ntitle = "Home"\n+++  \n<p>Home</p>').body[0];
    const yaml = parse('---yaml\ntitle: Home\n...  \n<p>Home</p>').body[0];

    assert.equal(toml.type, 'FrontmatterNode');
    assert.equal(toml.startDelimiter, '+++');
    assert.equal(toml.endDelimiter, '+++');
    assert.equal(toml.raw, '+++\ntitle = "Home"\n+++  ');
    assert.equal(yaml.type, 'FrontmatterNode');
    assert.equal(yaml.language, 'yaml');
    assert.equal(yaml.endDelimiter, '...');
    assert.equal(yaml.raw, '---yaml\ntitle: Home\n...  ');
  });
});
