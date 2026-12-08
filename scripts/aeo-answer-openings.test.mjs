import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const registry = [{
	page: 'src/content/docs/example.mdx',
	requiredOpening: "A terminal with built-in agents. You don't need a new editor.",
	placement: { firstParagraphOfSection: '## Comparing tools' },
	experimentId: 'AR-TEST-1',
	reviewBy: '2099-12-27',
}];
const [entry] = registry;
const section = (text) => `${entry.placement.firstParagraphOfSection}\n\n${text}`;

function fixture(t, entries = registry) {
	const repo = mkdtempSync(join(tmpdir(), 'aeo-answer-openings-'));
	t.after(() => rmSync(repo, { recursive: true, force: true }));
	mkdirSync(join(repo, 'scripts'));
	copyFileSync(new URL('./validate-aeo-answer-openings.mjs', import.meta.url), join(repo, 'scripts/validate-aeo-answer-openings.mjs'));
	for (const name of ['aeo-answer-openings.mjs', 'aeo-experiment-registry.mjs']) {
		copyFileSync(new URL(`./${name}`, import.meta.url), join(repo, 'scripts', name));
	}
	symlinkSync(new URL('../node_modules', import.meta.url), join(repo, 'node_modules'), 'dir');
	writeFileSync(join(repo, 'scripts/aeo-answer-openings.json'), JSON.stringify(entries));
	return {
		writePage(text) {
			const file = join(repo, entry.page);
			mkdirSync(dirname(file), { recursive: true });
			writeFileSync(file, text);
		},
		run() {
			return spawnSync(process.execPath, [join(repo, 'scripts/validate-aeo-answer-openings.mjs')], { encoding: 'utf8' });
		},
	};
}

test('preserves an opening through whitespace changes and surrounding copyedits', (t) => {
	const repo = fixture(t);
	repo.writePage(`New introduction.\n\n${section(`${entry.requiredOpening.replaceAll(' ', ' \n\t')}\n\nRevised remainder.`)}`);
	const result = repo.run();
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /AEO answer opening validation passed \(1 entries\)/);
});

for (const [name, text] of [
	['a hidden MDX expression', section(`{false && ${JSON.stringify(entry.requiredOpening)}}`)],
	['an indented later heading', section(`Other opening.\n   ## Another section\n${entry.requiredOpening}`)],
	['an inline code example', section(`\`${entry.requiredOpening}\``)],
	['a JSX component', section(`<span hidden>${entry.requiredOpening}</span>`)],
	['an MDX comment', section(`{/* ${entry.requiredOpening} */}`)],
]) {
	test(`does not count ${name} as the protected prose`, (t) => {
		const repo = fixture(t);
		repo.writePage(text);
		assertFailure(repo.run(), 'first prose paragraph');
	});
}

test('allows harmless inline formatting around the literal treatment', (t) => {
	const repo = fixture(t);
	repo.writePage(section(`**${entry.requiredOpening}**`));
	assert.equal(repo.run().status, 0);
});

test('invalid MDX HTML-comment syntax fails rather than hiding a treatment', (t) => {
	const repo = fixture(t);
	repo.writePage(section(`<!-- ${entry.requiredOpening} -->`));
	assertFailure(repo.run(), 'could not be parsed');
});

function assertFailure(result, reason, guarded = entry) {
	assert.equal(result.status, 1);
	for (const text of [
		'AEO answer opening check failed',
		guarded.page,
		guarded.experimentId,
		`review-by ${guarded.reviewBy}`,
		JSON.stringify(guarded.requiredOpening),
		reason,
		'part of a running measurement',
		'coordinate with the owning experiment or remove its registry entry deliberately',
		'scripts/aeo-answer-openings.json',
	]) assert.ok(result.stderr.includes(text), `Missing diagnostic: ${text}\n${result.stderr}`);
}

test('rejects removal of the treatment with actionable ownership and retirement details', (t) => {
	const repo = fixture(t);
	repo.writePage('An unrelated replacement opening.');
	assertFailure(repo.run(), 'missing required opening substring');
});

test('rejects registration of a page that does not exist', (t) => {
	const missing = { ...entry, page: 'src/content/docs/non-existent-page.mdx' };
	const repo = fixture(t, [missing]);
	repo.writePage(entry.requiredOpening);
	assertFailure(repo.run(), 'page does not exist', missing);
});

for (const [name, text] of [
	['a later paragraph in the declared section', section(`Unrelated opening.\n\n${entry.requiredOpening}`)],
	['a later section', `${section('Unrelated opening.')}\n\n## Later section\n\n${entry.requiredOpening}`],
	['an undeclared section', `## Different section\n\n${entry.requiredOpening}`],
	['a code block instead of prose', section(`\`\`\`text\n${entry.requiredOpening}\n\`\`\``)],
	['an example containing the section heading', `\`\`\`md\n${section(entry.requiredOpening)}\n\`\`\``],
]) {
	test(`rejects intact treatment moved to ${name}`, (t) => {
		const repo = fixture(t);
		repo.writePage(text);
		assertFailure(repo.run(), 'first prose paragraph');
	});
}

for (const [name, text] of [
	['punctuation', entry.requiredOpening.replace('.', '!')],
	['apostrophe form', entry.requiredOpening.replaceAll("'", '’')],
]) {
	test(`requires deliberate coordination for a change in ${name}`, (t) => {
		const repo = fixture(t);
		repo.writePage(section(text));
		assertFailure(repo.run(), 'missing required opening substring');
	});
}

test('an intact treatment past its review date warns without blocking CI', (t) => {
	const expired = { ...entry, reviewBy: '2000-01-01' };
	const repo = fixture(t, [expired]);
	repo.writePage(section(entry.requiredOpening));
	const result = repo.run();
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stderr, /due or overdue/);
	assert.match(result.stderr, /Dates do not block CI/);
});

test('an intact treatment remains valid on its UTC review-by date', (t) => {
	const repo = fixture(t, [{ ...entry, reviewBy: new Date().toISOString().slice(0, 10) }]);
	repo.writePage(section(entry.requiredOpening));
	const result = repo.run();
	assert.equal(result.status, 0, result.stderr);
});

test('registration requires an explicit section placement contract', (t) => {
	const repo = fixture(t, [{ ...entry, placement: undefined }]);
	repo.writePage(section(entry.requiredOpening));
	assertFailure(repo.run(), 'placement.firstParagraphOfSection must name a Markdown heading');
});

for (const reviewBy of ['not-a-date', '2099-2-01', '2099-02-30']) {
	test(`rejects invalid review-by date ${JSON.stringify(reviewBy)}`, (t) => {
		const invalid = { ...entry, reviewBy };
		const repo = fixture(t, [invalid]);
		repo.writePage(section(entry.requiredOpening));
		assertFailure(repo.run(), 'use a real YYYY-MM-DD calendar date', invalid);
	});
}

test('an expired entry still protects its treatment', (t) => {
	const expired = { ...entry, reviewBy: '2000-01-01' };
	const repo = fixture(t, [expired]);
	repo.writePage('An unrelated replacement opening.');
	assertFailure(repo.run(), 'missing required opening substring', expired);
});

test('retiring the registry entry removes the guard without requiring the page', (t) => {
	const result = fixture(t, []).run();
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /AEO answer opening validation passed \(0 entries\)/);
});
