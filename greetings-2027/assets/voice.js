// The recipient's name travels inside the link, after the #.
// The greeting is spoken by the visitor's own device; `Voice` behaves like an <audio> element.
var Greeting = {
  sender: 'Mehedi Hasan Anik',
  clean: function (s) { return String(s).replace(/\s+/g, ' ').trim().slice(0, 80) },
  encode: function (n) { return btoa(String.fromCharCode.apply(null, new TextEncoder().encode(n))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') },
  decode: function (s) {
    try { return Greeting.clean(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0) }))) }
    catch (e) { return '' }
  },
  lines: function (n) { return ['Hello ' + n + '.', Greeting.sender + ' sends you happy New Year greetings.', 'Wishing you a bright and successful 2027.'] },
  // Estimated word timings; the real voice corrects them as it speaks
  talk: function (n) {
    var t = .3, env = [], lines = Greeting.lines(n).map(function (l) {
      var row = l.split(' ').map(function (w) { var d = /2027/.test(w) ? 1.25 : .13 + .058 * w.length, r = [w, t, d]; t += d; return r });
      t += .55; return row });
    var dur = t - .2;
    for (var i = 0; i < dur * 25; i++) { var v = 0, s = i / 25;
      lines.forEach(function (l) { l.forEach(function (w) { var u = (s - w[1]) / w[2]; if (u >= 0 && u < 1) v = Math.round(3 + 6 * Math.sin(Math.PI * Math.min(1, u * 1.15 + .08))) }) });
      env.push(Math.max(0, v)) }
    return { lines: lines, env: env.join(''), fps: 25, dur: dur }
  }
};
function Voice(talk) {
  var S = window.speechSynthesis, run = 0, line = -1, base = 0, at = 0, me = this, keep = [];
  if (S) S.getVoices();
  function pick() {
    var v = S.getVoices().filter(function (x) { return /^en/i.test(x.lang) });
    function f(r, k) { return v.filter(function (x) { return r.test(x[k]) })[0] }
    return f(/natural|neural|premium|enhanced/i, 'name') || f(/google uk english male|google us english/i, 'name') || f(/en[-_]GB/i, 'lang') || v[0] }
  function clock() { return performance.now() / 1000 }
  function end(i) { var l = talk.lines[i], w = l[l.length - 1]; return w[1] + w[2] }
  this.ended = false;
  this.stop = function () { run++; if (S) S.cancel() };
  this.play = function () {
    var id = ++run; me.ended = false; line = -1;
    if (!S || me.muted) return Promise.reject(new Error('no voice'));
    S.cancel(); var v = pick();
    keep = talk.lines.map(function (l, i) {
      var text = l.map(function (w) { return w[0] }).join(' '), u = new SpeechSynthesisUtterance(text.replace('2027', 'twenty twenty-seven'));
      if (v) u.voice = v; u.lang = v ? v.lang : 'en-GB'; u.rate = .92;
      u.onstart = function () { if (id === run) { line = i; base = l[0][1]; at = clock() } };
      u.onboundary = function (e) { if (id !== run || line !== i || e.name && e.name !== 'word') return;
        var k = text.slice(0, e.charIndex + 1).split(' ').length - 1; base = l[Math.min(k, l.length - 1)][1]; at = clock() };
      u.onend = function () { if (id !== run) return; if (i === talk.lines.length - 1) me.ended = true; else { line = i; base = end(i); at = clock() } };
      return u });
    keep.forEach(function (u) { S.speak(u) });
    return Promise.resolve() };
  Object.defineProperty(this, 'currentTime', { set: function () { line = -1 }, get: function () {
    if (line < 0) return 0; var c = clock() - at;
    if (c > (end(line) - base) * 2 + 5) me.ended = true; // some phones never report the end
    return Math.min(end(line) + .3, base + c) } });
}
