// Reads the "Add a LinkedIn post" form and updates data/linkedin-posts.json.
// Editing the form updates the card. Deleting the form removes it.
import {appendFileSync, readFileSync, writeFileSync} from 'node:fs';

class FormError extends Error {}

const FILE = 'data/linkedin-posts.json';
const KEEP = 30;
const {action, issue} = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const before = readFileSync(FILE, 'utf8');
let posts = JSON.parse(before).filter(post => post.form !== issue.number);

try {
  let reply = '';
  if (action !== 'deleted') {
    const post = await readPost();
    posts = posts.filter(other => other.url !== post.url);
    posts.push(post);
    const when = new Intl.DateTimeFormat('en-GB', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka'}).format(new Date(post.date));
    reply = `Added to your portfolio. It should show on https://mhanik.com/#linkedin-posts in a few minutes.\n\n` +
      `**Date and time:** ${when}, Dhaka time\n\n` +
      `To change the card, edit this form. To remove it, delete this issue.`;
  }
  posts.sort((a, b) => b.date.localeCompare(a.date));
  finish(true, reply, JSON.stringify(posts.slice(0, KEEP), null, 2) + '\n');
} catch (error) {
  if (!(error instanceof FormError)) throw error;
  finish(false, `This post was not added yet. ${error.message}\n\nEdit the form above and save it to try again.`, before);
}

function finish(ok, reply, after) {
  if (after !== before) writeFileSync(FILE, after);
  writeFileSync(`${process.env.RUNNER_TEMP}/reply.md`, reply);
  appendFileSync(process.env.GITHUB_OUTPUT, `ok=${ok}\nchanged=${after !== before}\n`);
}

async function readPost() {
  const fields = {};
  for (const part of issue.body.replace(/\r/g, '').split(/^### /m).slice(1)) {
    const [label, ...rest] = part.split('\n');
    const value = rest.join(' ').replace(/\s+/g, ' ').trim();
    fields[label.trim()] ??= value === '_No response_' ? '' : value;
  }
  const url = await readLink(fields['LinkedIn post link'] || '');
  const title = shorten(fields.Title, 110);
  const line = shorten(fields['One line about it'], 180);
  if (!title) throw new FormError('The title is empty.');
  if (!line) throw new FormError('The one line is empty.');
  return {form: issue.number, url, title, line, date: readDate(fields['Date and time'], url)};
}

async function readLink(text) {
  let url = parseLink(text);
  // Short links do not hold the date, so look up where they lead
  if (url.hostname === 'lnkd.in') {
    try {
      const response = await fetch(url, {redirect: 'manual', signal: AbortSignal.timeout(8000)});
      url = parseLink(response.headers.get('location') || '');
    } catch { /* the short link still works on the card */ }
  }
  return url.origin + url.pathname;
}

function parseLink(text) {
  let url;
  try { url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch { url = null; }
  const known = url && (url.hostname === 'lnkd.in' ||
    (/(^|\.)linkedin\.com$/.test(url.hostname) && /^\/(posts|feed\/update|pulse)\/./.test(url.pathname)));
  if (!known || url.port || url.username) throw new FormError('The link does not look like a LinkedIn post.');
  url.protocol = 'https:';
  return url;
}

function readDate(text, url) {
  if (text) {
    const match = text.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})$/);
    const date = match && new Date(`${match[1]}T${match[2].padStart(2, '0')}:${match[3]}:00+06:00`);
    if (!date || Number.isNaN(date.getTime())) throw new FormError('Write the date and time like this: 2027-01-05 20:30, or leave it empty.');
    return date.toISOString();
  }
  // The number in a post link starts with the time it was posted, in milliseconds
  const id = url.match(/(?:activity|share|ugcPost)(?:-|:|%3A)(\d{19})(?!\d)/i)?.[1];
  const time = id ? Number(BigInt(id) >> 22n) : NaN;
  const usable = time > Date.UTC(2012, 0) && time < Date.now() + 864e5;
  return new Date(usable ? time : issue.created_at).toISOString();
}

function shorten(text = '', max) {
  return text.length <= max ? text : text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}
