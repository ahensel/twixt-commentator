const { firstJsonValue } = require('../lib/littleGolemClient');

describe('firstJsonValue', () => {
  it('returns a single JSON object unchanged', () => {
    const json = '{"a":1,"b":[2,3]}';
    expect(firstJsonValue(json)).toEqual(json);
    expect(JSON.parse(firstJsonValue(json))).toEqual({ a: 1, b: [2, 3] });
  });

  it('returns the first object when two valid JSON objects are concatenated', () => {
    const first = '{"a":1,"b":[2,3]}';
    const second = '{"a":2,"b":[4,5]}';
    expect(firstJsonValue(first + second)).toEqual(first);
    expect(JSON.parse(firstJsonValue(first + second))).toEqual({ a: 1, b: [2, 3] });
  });

  it('returns the first object when concatenated objects are separated by whitespace', () => {
    const first = '{"a":1}';
    const second = '{"a":2}';
    expect(firstJsonValue(first + '\n  ' + second)).toEqual(first);
  });

  it('returns the first object when concatenated objects contain string values with braces', () => {
    const first = '{"a":1,"s":"x}{y"}';
    const second = '{"a":2,"s":"{}"}';
    expect(firstJsonValue(first + second)).toEqual(first);
    expect(JSON.parse(firstJsonValue(first + second))).toEqual({ a: 1, s: 'x}{y' });
  });

  it('returns the first object when concatenated objects contain string values with escaped quotes', () => {
    const first = '{"a":1,"s":"he said \\"}\\" and left"}';
    const second = '{"a":2}';
    expect(firstJsonValue(first + second)).toEqual(first);
    expect(JSON.parse(firstJsonValue(first + second))).toEqual({ a: 1, s: 'he said "}" and left' });
  });

  it('returns the input unchanged when the text is not complete JSON', () => {
    const text = '{"a":1';
    expect(firstJsonValue(text)).toEqual(text);
  });

  it('uses the real LittleGolem game 2567853 fixture to verify jmove values are preserved', () => {
    const fs = require('fs');
    const path = require('path');
    const fixturePath = path.join(__dirname, 'fixtures', 'user_paste_2567853.json');
    if (!fs.existsSync(fixturePath)) return;

    const text = fs.readFileSync(fixturePath, 'utf8');
    const firstJson = firstJsonValue(text);
    expect(() => JSON.parse(firstJson)).not.toThrow();

    const parsed = JSON.parse(firstJson);
    expect(parsed.gid).toBe(2567853);
    expect(parsed.moves).toHaveLength(27);

    // Check the specific jmove values that caused the issue
    const jmoves = parsed.moves.map(m => m.jmove);
    expect(jmoves[2]).toBe('u}');
    expect(jmoves[3]).toBe('x}');
    expect(jmoves[22]).toBe('}{');
  });
});