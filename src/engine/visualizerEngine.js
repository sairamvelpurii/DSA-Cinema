// Deterministic Step-by-Step Algorithm Visualizer Engine for Two Pointers
// Every step captures exact state, pointers, and WHY the pointer moves.

export function generateSteps(engineKey, rawInput) {
  if (rawInput && Array.isArray(rawInput.steps) && rawInput.steps.length > 0) {
    return rawInput.steps;
  }
  switch (engineKey) {
    case 'reverse-string':
      return stepsReverseString(rawInput);
    case 'valid-palindrome':
      return stepsValidPalindrome(rawInput);
    case 'valid-palindrome-ii':
      return stepsValidPalindromeII(rawInput);
    case 'merge-strings-alternately':
      return stepsMergeStringsAlternately(rawInput);
    case 'merge-sorted-array':
      return stepsMergeSortedArray(rawInput);
    case 'remove-duplicates-from-sorted-array':
      return stepsRemoveDuplicates(rawInput);
    case 'two-sum-ii':
      return stepsTwoSumII(rawInput);
    case '3sum':
      return stepsThreeSum(rawInput);
    case '4sum':
      return stepsFourSum(rawInput);
    case 'rotate-array':
      return stepsRotateArray(rawInput);
    case 'container-with-most-water':
      return stepsContainerMostWater(rawInput);
    case 'boats-to-save-people':
      return stepsBoatsToSavePeople(rawInput);
    case 'trapping-rain-water':
      return stepsTrappingRainWater(rawInput);
    case 'binary-search-trace':
      return stepsBinarySearchTrace(rawInput);
    case 'sliding-window-trace':
      return stepsSlidingWindowTrace(rawInput);
    case 'stack-trace':
      return stepsStackTrace(rawInput);
    case 'dp-table-trace':
      return stepsDpTableTrace(rawInput);
    case 'hash-trace':
      return stepsHashTrace(rawInput);
    case 'generic-trace':
    default:
      return stepsGenericTrace(rawInput);
  }
}

export function parseCustomInput(engineKey, text) {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('Input cannot be empty.');

  switch (engineKey) {
    case 'reverse-string': {
      const arr = trimmed.includes(',')
        ? trimmed.split(',').map((x) => x.trim()).filter(Boolean).map((x) => x[0])
        : trimmed.split('');
      if (arr.length === 0) throw new Error('Provide at least 1 character.');
      return { s: arr.slice(0, 16) };
    }
    case 'valid-palindrome':
    case 'valid-palindrome-ii':
      return { s: trimmed.slice(0, 40) };
    case 'merge-strings-alternately': {
      const parts = trimmed.split('|').map((p) => p.trim());
      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        throw new Error('Use format: word1 | word2 (example: abc | pqrs)');
      }
      return { word1: parts[0].slice(0, 12), word2: parts[1].slice(0, 12) };
    }
    case 'merge-sorted-array': {
      const parts = trimmed.split('|').map((p) => p.trim());
      if (parts.length !== 2) {
        throw new Error('Use format: sorted_nums1 | sorted_nums2 (example: 1,2,3 | 2,5,6)');
      }
      const a1 = parts[0] ? parts[0].split(',').map((n) => Number(n.trim())) : [];
      const a2 = parts[1] ? parts[1].split(',').map((n) => Number(n.trim())) : [];
      if (a1.some(Number.isNaN) || a2.some(Number.isNaN)) throw new Error('Only numbers allowed.');
      a1.sort((a, b) => a - b);
      a2.sort((a, b) => a - b);
      return {
        nums1: [...a1, ...Array(a2.length).fill(0)],
        m: a1.length,
        nums2: a2,
        n: a2.length,
      };
    }
    case 'remove-duplicates-from-sorted-array':
    case '3sum':
    case 'container-with-most-water':
    case 'trapping-rain-water': {
      const nums = trimmed.split(',').map((n) => Number(n.trim()));
      if (nums.length === 0 || nums.some(Number.isNaN)) {
        throw new Error('Provide comma-separated integers (example: 1,8,6,2,5,4,8,3,7)');
      }
      if (engineKey === 'remove-duplicates-from-sorted-array') nums.sort((a, b) => a - b);
      if ((engineKey === 'container-with-most-water' || engineKey === 'trapping-rain-water') && nums.some((n) => n < 0)) {
        throw new Error('Heights must be non-negative integers.');
      }
      return { nums: nums.slice(0, 14), height: nums.slice(0, 14) };
    }
    case 'two-sum-ii':
    case '4sum':
    case 'rotate-array':
    case 'boats-to-save-people': {
      const parts = trimmed.split('|').map((p) => p.trim());
      if (parts.length !== 2) {
        throw new Error('Use format: nums_csv | value (example: 2,7,11,15 | 9)');
      }
      const nums = parts[0].split(',').map((n) => Number(n.trim()));
      const val = Number(parts[1]);
      if (nums.length === 0 || nums.some(Number.isNaN) || Number.isNaN(val)) {
        throw new Error('Invalid numbers. Use format: 2,7,11,15 | 9');
      }
      if (engineKey === 'two-sum-ii') {
        nums.sort((a, b) => a - b);
        return { numbers: nums.slice(0, 12), target: val };
      }
      if (engineKey === '4sum') return { nums: nums.slice(0, 10), target: val };
      if (engineKey === 'rotate-array') return { nums: nums.slice(0, 12), k: Math.max(0, Math.floor(val)) };
      return { people: nums.slice(0, 12), limit: Math.max(1, val) };
    }
    case 'binary-search-trace': {
      const parts = trimmed.split('|').map((p) => p.trim());
      if (parts.length !== 2) throw new Error('Use format: sorted_nums | target (example: 1,3,5,7,9 | 7)');
      const nums = parts[0].split(',').map((n) => Number(n.trim())).sort((a, b) => a - b);
      const target = Number(parts[1]);
      if (nums.some(Number.isNaN) || Number.isNaN(target)) throw new Error('Invalid numbers.');
      return { nums: nums.slice(0, 14), target };
    }
    case 'sliding-window-trace':
    case 'hash-trace':
    case 'dp-table-trace':
    case 'stack-trace':
    case 'generic-trace': {
      if (trimmed.includes(',')) {
        const vals = trimmed.split(',').map((x) => {
          const n = Number(x.trim());
          return Number.isNaN(n) ? x.trim() : n;
        });
        return { nums: vals.slice(0, 14), s: vals.slice(0, 14).join('') };
      }
      return { s: trimmed.slice(0, 18), nums: trimmed.split('') };
    }
    default:
      throw new Error('Custom input not supported for this engine.');
  }
}

export function formatInputForBox(engineKey, input) {
  if (!input) return '';
  switch (engineKey) {
    case 'reverse-string':
      return (input.s || []).join('');
    case 'valid-palindrome':
    case 'valid-palindrome-ii':
      return input.s || '';
    case 'merge-strings-alternately':
      return `${input.word1 || ''} | ${input.word2 || ''}`;
    case 'merge-sorted-array':
      return `${(input.nums1 || []).slice(0, input.m).join(',')} | ${(input.nums2 || []).join(',')}`;
    case 'remove-duplicates-from-sorted-array':
    case '3sum':
      return (input.nums || []).join(',');
    case 'container-with-most-water':
    case 'trapping-rain-water':
      return (input.height || input.nums || []).join(',');
    case 'two-sum-ii':
      return `${(input.numbers || []).join(',')} | ${input.target}`;
    case '4sum':
      return `${(input.nums || []).join(',')} | ${input.target}`;
    case 'rotate-array':
      return `${(input.nums || []).join(',')} | ${input.k}`;
    case 'boats-to-save-people':
      return `${(input.people || []).join(',')} | ${input.limit}`;
    case 'binary-search-trace':
      return `${(input.nums || []).join(',')} | ${input.target ?? 0}`;
    default:
      return Array.isArray(input.nums) ? input.nums.join(',') : (input.s || '');
  }
}

// 1. Reverse String
function stepsReverseString(input) {
  const s = [...(input.s || ['h', 'e', 'l', 'l', 'o'])];
  const steps = [];
  let l = 0;
  let r = s.length - 1;
  const settled = new Set();

  steps.push({
    type: 'array',
    array: [...s],
    pointers: l <= r ? [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }] : [],
    highlights: { settled: [], active: [l, r] },
    metrics: { Swaps: 0, Window: `${l}..${r}` },
    decisionBadge: 'INIT',
    why: `Place L at index 0 and R at index ${r}. Swapping outer endpoints symmetrically moves both characters straight to their final positions in O(1) space.`,
  });

  let swaps = 0;
  while (l < r) {
    const leftChar = s[l];
    const rightChar = s[r];
    [s[l], s[r]] = [s[r], s[l]];
    swaps += 1;
    settled.add(l);
    settled.add(r);

    steps.push({
      type: 'array',
      array: [...s],
      pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
      highlights: { settled: Array.from(settled), swapped: [l, r] },
      metrics: { Swaps: swaps, Exchanged: `'${leftChar}' ↔ '${rightChar}'` },
      decisionBadge: 'SWAP',
      why: `Swap s[${l}] ('${leftChar}') with s[${r}] ('${rightChar}'). Both outer seats are now permanently settled. Next: L moves right (+1), R moves left (-1).`,
    });
    l += 1;
    r -= 1;
  }

  steps.push({
    type: 'array',
    array: [...s],
    pointers: l === r ? [{ index: l, label: 'L=R', color: 'emerald' }] : [],
    highlights: { settled: s.map((_, idx) => idx) },
    metrics: { Swaps: swaps, Result: s.join('') },
    decisionBadge: 'DONE',
    why: l === r
      ? `L and R met at center index ${l} ('${s[l]}'). A single center element mirrors itself, so reversal finishes in ${swaps} swaps!`
      : `L (${l}) crossed R (${r}). Every pair has swapped—in-place reversal complete!`,
  });
  return steps;
}

// 2. Valid Palindrome
function stepsValidPalindrome(input) {
  const s = (input.s || 'A man, a plan, a canal: Panama').split('');
  const isAlnum = (ch) => /^[a-z0-9]$/i.test(ch);
  const steps = [];
  let l = 0;
  let r = s.length - 1;
  const matched = new Set();
  const skipped = new Set();

  steps.push({
    type: 'array',
    array: s,
    pointers: l <= r ? [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }] : [],
    highlights: { settled: [], skipped: [] },
    metrics: { Status: 'Scanning', MatchedPairs: 0 },
    decisionBadge: 'INIT',
    why: `Start L = 0 and R = ${r}. We skip non-alphanumeric static directly in-place rather than allocating an O(n) cleaned copy string.`,
  });

  let pairs = 0;
  while (l < r) {
    while (l < r && !isAlnum(s[l])) {
      skipped.add(l);
      steps.push({
        type: 'array',
        array: s,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { settled: Array.from(matched), skipped: Array.from(skipped), active: [l] },
        metrics: { Action: `Skip '${s[l]}'`, MatchedPairs: pairs },
        decisionBadge: 'SKIP NOISE (L)',
        why: `s[${l}] ('${s[l]}') is non-alphanumeric noise. Advance L += 1 without touching R or allocating extra memory.`,
      });
      l += 1;
    }
    while (l < r && !isAlnum(s[r])) {
      skipped.add(r);
      steps.push({
        type: 'array',
        array: s,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { settled: Array.from(matched), skipped: Array.from(skipped), active: [r] },
        metrics: { Action: `Skip '${s[r]}'`, MatchedPairs: pairs },
        decisionBadge: 'SKIP NOISE (R)',
        why: `s[${r}] ('${s[r]}') is non-alphanumeric noise. Retreat R -= 1 to land on the next genuine clue character.`,
      });
      r -= 1;
    }
    if (l >= r) break;

    const lc = s[l].toLowerCase();
    const rc = s[r].toLowerCase();
    if (lc !== rc) {
      steps.push({
        type: 'array',
        array: s,
        pointers: [{ index: l, label: 'L', color: 'rose' }, { index: r, label: 'R', color: 'rose' }],
        highlights: { settled: Array.from(matched), skipped: Array.from(skipped), conflict: [l, r] },
        metrics: { Compare: `'${lc}' != '${rc}'`, Result: 'False' },
        decisionBadge: 'MISMATCH -> FALSE',
        why: `Both pointers stand on valid characters: '${lc}' vs '${rc}'. They disagree! Return False immediately.`,
      });
      return steps;
    }

    matched.add(l);
    matched.add(r);
    pairs += 1;
    steps.push({
      type: 'array',
      array: s,
      pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
      highlights: { settled: Array.from(matched), skipped: Array.from(skipped), active: [l, r] },
      metrics: { Compare: `'${lc}' == '${rc}'`, MatchedPairs: pairs },
      decisionBadge: 'MATCH',
      why: `s[${l}].lower() ('${lc}') equals s[${r}].lower() ('${rc}'). Move both inward: L += 1, R -= 1.`,
    });
    l += 1;
    r -= 1;
  }

  steps.push({
    type: 'array',
    array: s,
    pointers: l === r ? [{ index: l, label: 'L=R', color: 'emerald' }] : [],
    highlights: { settled: Array.from(matched), skipped: Array.from(skipped) },
    metrics: { MatchedPairs: pairs, Result: 'True' },
    decisionBadge: 'PALINDROME -> TRUE',
    why: `Pointers converged with zero mismatches across all alphanumeric pairs. Return True in O(1) space!`,
  });
  return steps;
}

// 3. Valid Palindrome II
function stepsValidPalindromeII(input) {
  const s = (input.s || 'abca').split('');
  const steps = [];
  let l = 0;
  let r = s.length - 1;
  const matched = new Set();

  steps.push({
    type: 'array',
    array: s,
    pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
    highlights: { settled: [] },
    metrics: { SkipsBudget: 1, Phase: 'Outer Match' },
    decisionBadge: 'INIT',
    why: `Start with 1 deletion budget. Match mirrored ends greedily until the very first mismatch.`,
  });

  const checkSub = (subL, subR, branchName) => {
    let a = subL;
    let b = subR;
    while (a < b) {
      if (s[a] !== s[b]) {
        steps.push({
          type: 'array',
          array: s,
          pointers: [{ index: a, label: 'a', color: 'rose' }, { index: b, label: 'b', color: 'rose' }],
          highlights: { conflict: [a, b], settled: Array.from(matched) },
          metrics: { Branch: branchName, Status: 'Failed' },
          decisionBadge: `${branchName} FAILS`,
          why: `Inside ${branchName}, s[${a}] ('${s[a]}') != s[${b}] ('${s[b]}'). No deletions remain—this branch fails.`,
        });
        return false;
      }
      steps.push({
        type: 'array',
        array: s,
        pointers: [{ index: a, label: 'a', color: 'teal' }, { index: b, label: 'b', color: 'amber' }],
        highlights: { active: [a, b], settled: Array.from(matched) },
        metrics: { Branch: branchName, Compare: `'${s[a]}'=='${s[b]}'` },
        decisionBadge: `${branchName}: MATCH`,
        why: `Inside ${branchName}, s[${a}] == s[${b}] ('${s[a]}'). Keep narrowing inward.`,
      });
      a += 1;
      b -= 1;
    }
    steps.push({
      type: 'array',
      array: s,
      pointers: [],
      highlights: { settled: s.map((_, idx) => idx) },
      metrics: { Branch: branchName, Result: 'True' },
      decisionBadge: `${branchName} SUCCEEDS!`,
      why: `${branchName} verified symmetric with 0 extra deletions! Return True.`,
    });
    return true;
  };

  while (l < r) {
    if (s[l] === s[r]) {
      matched.add(l);
      matched.add(r);
      steps.push({
        type: 'array',
        array: s,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { settled: Array.from(matched), active: [l, r] },
        metrics: { Compare: `'${s[l]}'=='${s[r]}'`, SkipsLeft: 1 },
        decisionBadge: 'MATCH',
        why: `Outer ends s[${l}] and s[${r}] both equal '${s[l]}'. No reason to spend our deletion yet—advance both inward.`,
      });
      l += 1;
      r -= 1;
    } else {
      steps.push({
        type: 'array',
        array: s,
        pointers: [{ index: l, label: 'L', color: 'rose' }, { index: r, label: 'R', color: 'rose' }],
        highlights: { conflict: [l, r], settled: Array.from(matched) },
        metrics: { Mismatch: `'${s[l]}' vs '${s[r]}'`, SkipsLeft: '1 -> Branch!' },
        decisionBadge: 'FIRST MISMATCH!',
        why: `First conflict at L=${l} ('${s[l]}') != R=${r} ('${s[r]}'). Only skipping L or skipping R can resolve this! Test Branch 1: [${l + 1}..${r}], then Branch 2: [${l}..${r - 1}].`,
      });
      const leftOk = checkSub(l + 1, r, `Skip L[${l}]`);
      if (leftOk) return steps;
      const rightOk = checkSub(l, r - 1, `Skip R[${r}]`);
      if (!rightOk) {
        steps.push({
          type: 'array',
          array: s,
          pointers: [],
          highlights: { conflict: [l, r] },
          metrics: { Result: 'False' },
          decisionBadge: 'BOTH FAILED -> FALSE',
          why: `Neither skipping L nor skipping R leaves a palindrome. More than 1 deletion needed -> return False.`,
        });
      }
      return steps;
    }
  }

  steps.push({
    type: 'array',
    array: s,
    pointers: [],
    highlights: { settled: s.map((_, idx) => idx) },
    metrics: { SkipsUsed: 0, Result: 'True' },
    decisionBadge: 'ALREADY PALINDROME -> TRUE',
    why: `Zero mismatches encountered—0 deletions needed! Return True.`,
  });
  return steps;
}

// 4. Merge Strings Alternately
function stepsMergeStringsAlternately(input) {
  const w1 = (input.word1 || 'ab').split('');
  const w2 = (input.word2 || 'pqrs').split('');
  const steps = [];
  const res = [];
  let i = 0;
  let j = 0;

  steps.push({
    type: 'dual-array',
    array: w1,
    secondaryArray: w2,
    outputArray: [],
    pointers: [
      { index: 0, label: 'i', color: 'teal', target: 'primary' },
      { index: 0, label: 'j', color: 'amber', target: 'secondary' },
    ],
    highlights: { primarySettled: [], secondarySettled: [] },
    metrics: { Output: '""', Remaining: `${w1.length} + ${w2.length}` },
    decisionBadge: 'INIT',
    why: `Maintain independent track cursors i=0 in word1 and j=0 in word2. Loop while i < ${w1.length} OR j < ${w2.length}.`,
  });

  while (i < w1.length || j < w2.length) {
    if (i < w1.length) {
      res.push(w1[i]);
      steps.push({
        type: 'dual-array',
        array: w1,
        secondaryArray: w2,
        outputArray: [...res],
        pointers: [
          { index: i, label: 'i', color: 'teal', target: 'primary' },
          ...(j < w2.length ? [{ index: j, label: 'j', color: 'amber', target: 'secondary' }] : []),
        ],
        highlights: {
          primarySettled: Array.from({ length: i + 1 }, (_, idx) => idx),
          secondarySettled: Array.from({ length: j }, (_, idx) => idx),
        },
        metrics: { Picked: `word1[${i}]='${w1[i]}'`, Output: res.join('') },
        decisionBadge: 'TAKE WORD1',
        why: `i=${i} is in bounds, so append word1[${i}] ('${w1[i]}') and advance i -> ${i + 1}.`,
      });
      i += 1;
    }
    if (j < w2.length) {
      res.push(w2[j]);
      steps.push({
        type: 'dual-array',
        array: w1,
        secondaryArray: w2,
        outputArray: [...res],
        pointers: [
          ...(i < w1.length ? [{ index: i, label: 'i', color: 'teal', target: 'primary' }] : []),
          { index: j, label: 'j', color: 'amber', target: 'secondary' },
        ],
        highlights: {
          primarySettled: Array.from({ length: i }, (_, idx) => idx),
          secondarySettled: Array.from({ length: j + 1 }, (_, idx) => idx),
        },
        metrics: { Picked: `word2[${j}]='${w2[j]}'`, Output: res.join('') },
        decisionBadge: i >= w1.length ? 'DRAIN TAIL (WORD2)' : 'TAKE WORD2',
        why: i >= w1.length
          ? `word1 is exhausted, so append leftover word2[${j}] ('${w2[j]}') without dropping the tail!`
          : `j=${j} is in bounds, so alternate to word2[${j}] ('${w2[j]}') and advance j -> ${j + 1}.`,
      });
      j += 1;
    }
  }

  steps.push({
    type: 'dual-array',
    array: w1,
    secondaryArray: w2,
    outputArray: [...res],
    pointers: [],
    highlights: {
      primarySettled: w1.map((_, idx) => idx),
      secondarySettled: w2.map((_, idx) => idx),
    },
    metrics: { Output: `"${res.join('')}"`, Time: 'O(n + m)' },
    decisionBadge: 'MERGED',
    why: `Both streams completely exhausted! Final interleaved string: "${res.join('')}".`,
  });
  return steps;
}

// 5. Merge Sorted Array (backward write)
function stepsMergeSortedArray(input) {
  const nums1 = [...(input.nums1 || [1, 2, 3, 0, 0, 0])];
  const m = input.m ?? 3;
  const nums2 = [...(input.nums2 || [2, 5, 6])];
  const n = input.n ?? nums2.length;

  const steps = [];
  let p1 = m - 1;
  let p2 = n - 1;
  let write = m + n - 1;
  const settled = new Set();

  steps.push({
    type: 'dual-array',
    array: [...nums1],
    secondaryArray: [...nums2],
    pointers: [
      ...(p1 >= 0 ? [{ index: p1, label: 'p1', color: 'teal', target: 'primary' }] : []),
      ...(write >= 0 ? [{ index: write, label: 'W', color: 'emerald', target: 'primary' }] : []),
      ...(p2 >= 0 ? [{ index: p2, label: 'p2', color: 'amber', target: 'secondary' }] : []),
    ],
    highlights: { primarySettled: [], secondarySettled: [] },
    metrics: { p1, p2, write },
    decisionBadge: 'INIT BACKWARD',
    why: `Start from the BACK: p1=${p1}, p2=${p2}, write=${write}. Filling largest-first into trailing zero slots ensures unread nums1 entries are NEVER overwritten.`,
  });

  while (p2 >= 0) {
    const takeFrom1 = p1 >= 0 && nums1[p1] > nums2[p2];
    const chosenVal = takeFrom1 ? nums1[p1] : nums2[p2];
    const reason = takeFrom1
      ? `nums1[${p1}] (${nums1[p1]}) > nums2[${p2}] (${nums2[p2]}), so write ${nums1[p1]} into slot ${write} and step p1 -= 1.`
      : p1 >= 0
      ? `nums2[${p2}] (${nums2[p2]}) >= nums1[${p1}] (${nums1[p1]}), so write ${nums2[p2]} into slot ${write} and step p2 -= 1.`
      : `p1 < 0 (nums1 front exhausted), so copy remaining nums2[${p2}] (${nums2[p2]}) into slot ${write}.`;

    nums1[write] = chosenVal;
    settled.add(write);
    if (takeFrom1) p1 -= 1;
    else p2 -= 1;

    steps.push({
      type: 'dual-array',
      array: [...nums1],
      secondaryArray: [...nums2],
      pointers: [
        ...(p1 >= 0 ? [{ index: p1, label: 'p1', color: 'teal', target: 'primary' }] : []),
        { index: write, label: 'W', color: 'emerald', target: 'primary' },
        ...(p2 >= 0 ? [{ index: p2, label: 'p2', color: 'amber', target: 'secondary' }] : []),
      ],
      highlights: { primarySettled: Array.from(settled), secondarySettled: [] },
      metrics: { Placed: chosenVal, Slot: write, p1, p2 },
      decisionBadge: takeFrom1 ? 'WRITE FROM NUMS1' : 'WRITE FROM NUMS2',
      why: reason,
    });
    write -= 1;
  }

  steps.push({
    type: 'dual-array',
    array: [...nums1],
    secondaryArray: [...nums2],
    pointers: [],
    highlights: { primarySettled: nums1.map((_, idx) => idx), secondarySettled: nums2.map((_, idx) => idx) },
    metrics: { Result: `[${nums1.join(', ')}]`, ExtraSpace: 'O(1)' },
    decisionBadge: 'MERGED IN-PLACE',
    why: `p2 < 0! All of nums2 is merged, and any remaining front entries of nums1 are already sitting in exact sorted order.`,
  });
  return steps;
}

// 6. Remove Duplicates From Sorted Array
function stepsRemoveDuplicates(input) {
  const nums = [...(input.nums || [0, 0, 1, 1, 1, 2, 2, 3, 3, 4])];
  const steps = [];
  if (nums.length === 0) return steps;

  let write = 1;
  steps.push({
    type: 'array',
    array: [...nums],
    pointers: [
      ...(nums.length > 1 ? [{ index: 1, label: 'R', color: 'teal' }] : []),
      { index: Math.min(write, nums.length - 1), label: 'W', color: 'amber' },
    ],
    highlights: { settled: [0] },
    metrics: { UniqueCount_k: 1, WriteIdx: write },
    decisionBadge: 'INIT',
    why: `Index 0 (${nums[0]}) is always the first unique value. Start write=1 and sweep read from 1 upward.`,
  });

  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[read - 1]) {
      nums[write] = nums[read];
      steps.push({
        type: 'array',
        array: [...nums],
        pointers: [
          { index: read, label: 'R', color: 'teal' },
          { index: write, label: 'W', color: 'amber' },
        ],
        highlights: { settled: Array.from({ length: write + 1 }, (_, i) => i), active: [read, write] },
        metrics: { UniqueCount_k: write + 1, Wrote: nums[read] },
        decisionBadge: 'NEW UNIQUE -> WRITE',
        why: `nums[${read}] (${nums[read]}) != nums[${read - 1}] (${nums[read - 1]}). Copy ${nums[read]} to nums[write=${write}] and advance write -> ${write + 1}.`,
      });
      write += 1;
    } else {
      steps.push({
        type: 'array',
        array: [...nums],
        pointers: [
          { index: read, label: 'R', color: 'teal' },
          { index: Math.min(write, nums.length - 1), label: 'W', color: 'amber' },
        ],
        highlights: { settled: Array.from({ length: write }, (_, i) => i), skipped: [read] },
        metrics: { UniqueCount_k: write, SkippedDup: nums[read] },
        decisionBadge: 'DUPLICATE -> SKIP',
        why: `nums[${read}] (${nums[read]}) == nums[${read - 1}]. Adjacent duplicate! Advance read without advancing write.`,
      });
    }
  }

  steps.push({
    type: 'array',
    array: [...nums],
    pointers: [],
    highlights: { settled: Array.from({ length: write }, (_, i) => i) },
    metrics: { k: write, ValidPrefix: `[${nums.slice(0, write).join(', ')}]` },
    decisionBadge: `DONE (k = ${write})`,
    why: `Sweep complete! The first k=${write} indices hold all unique elements in sorted order.`,
  });
  return steps;
}

// 7. Two Sum II
function stepsTwoSumII(input) {
  const numbers = [...(input.numbers || [2, 7, 11, 15])];
  const target = input.target ?? 9;
  const steps = [];
  let l = 0;
  let r = numbers.length - 1;
  const eliminated = new Set();

  steps.push({
    type: 'array',
    array: numbers,
    pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
    highlights: { skipped: [] },
    metrics: { Target: target, CurrentSum: numbers[l] + numbers[r] },
    decisionBadge: 'INIT',
    why: `Array is sorted! Place L=0 (min ${numbers[l]}) and R=${r} (max ${numbers[r]}). Each step eliminates an entire extreme row or column.`,
  });

  while (l < r) {
    const sum = numbers[l] + numbers[r];
    if (sum > target) {
      eliminated.add(r);
      steps.push({
        type: 'array',
        array: numbers,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { skipped: Array.from(eliminated), active: [l, r] },
        metrics: { Target: target, Sum: `${numbers[l]} + ${numbers[r]} = ${sum} > ${target}` },
        decisionBadge: 'TOO HIGH -> R -= 1',
        why: `${sum} > ${target}. Even paired with the SMALLEST surviving value (${numbers[l]}), ${numbers[r]} is too large—so R=${r} is impossible! Move R -= 1.`,
      });
      r -= 1;
    } else if (sum < target) {
      eliminated.add(l);
      steps.push({
        type: 'array',
        array: numbers,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { skipped: Array.from(eliminated), active: [l, r] },
        metrics: { Target: target, Sum: `${numbers[l]} + ${numbers[r]} = ${sum} < ${target}` },
        decisionBadge: 'TOO LOW -> L += 1',
        why: `${sum} < ${target}. Even paired with the LARGEST surviving value (${numbers[r]}), ${numbers[l]} is too small—so L=${l} is impossible! Move L += 1.`,
      });
      l += 1;
    } else {
      steps.push({
        type: 'array',
        array: numbers,
        pointers: [{ index: l, label: 'L', color: 'emerald' }, { index: r, label: 'R', color: 'emerald' }],
        highlights: { settled: [l, r], skipped: Array.from(eliminated) },
        metrics: { Sum: `${numbers[l]} + ${numbers[r]} = ${target}`, Return_1Based: `[${l + 1}, ${r + 1}]` },
        decisionBadge: 'TARGET HIT!',
        why: `Exact match: ${numbers[l]} + ${numbers[r]} == ${target}! Return 1-based indices [${l + 1}, ${r + 1}].`,
      });
      return steps;
    }
  }

  steps.push({
    type: 'array',
    array: numbers,
    pointers: [],
    highlights: { skipped: Array.from(eliminated) },
    metrics: { Result: '[]' },
    decisionBadge: 'NO PAIR FOUND',
    why: `Pointers met without hitting target ${target}.`,
  });
  return steps;
}

// 8. 3Sum
function stepsThreeSum(input) {
  const nums = [...(input.nums || [-1, 0, 1, 2, -1, -4])].sort((a, b) => a - b);
  const steps = [];
  const res = [];

  steps.push({
    type: 'array',
    array: nums,
    pointers: [],
    highlights: {},
    metrics: { Sorted: 'Yes', FoundTriplets: 0 },
    decisionBadge: 'SORT FIRST',
    why: `Sort nums ascending: [${nums.join(', ')}]. Sorting lets us fix anchor i, run Two Sum II with (L, R), and skip duplicate neighbors.`,
  });

  for (let i = 0; i < nums.length - 2; i++) {
    if (nums[i] > 0) {
      steps.push({
        type: 'array',
        array: nums,
        pointers: [{ index: i, label: 'i', color: 'rose' }],
        highlights: { conflict: [i] },
        metrics: { Anchor: nums[i], Triplets: JSON.stringify(res) },
        decisionBadge: 'PRUNE (> 0)',
        why: `Anchor nums[${i}] = ${nums[i]} > 0. Since remaining sorted values are also positive, no triplet can sum to 0. Break early!`,
      });
      break;
    }
    if (i > 0 && nums[i] === nums[i - 1]) {
      steps.push({
        type: 'array',
        array: nums,
        pointers: [{ index: i, label: 'i', color: 'rose' }],
        highlights: { skipped: [i] },
        metrics: { SkippedAnchor: nums[i], Triplets: JSON.stringify(res) },
        decisionBadge: 'SKIP DUP ANCHOR',
        why: `nums[${i}] == nums[${i - 1}] (${nums[i]}). Already searched this anchor value—skip to avoid duplicate triplets!`,
      });
      continue;
    }

    let l = i + 1;
    let r = nums.length - 1;
    while (l < r) {
      const total = nums[i] + nums[l] + nums[r];
      if (total < 0) {
        steps.push({
          type: 'array',
          array: nums,
          pointers: [
            { index: i, label: 'i', color: 'emerald' },
            { index: l, label: 'L', color: 'teal' },
            { index: r, label: 'R', color: 'amber' },
          ],
          highlights: { active: [i, l, r] },
          metrics: { Sum: `${nums[i]}+${nums[l]}+${nums[r]}=${total}`, Found: res.length },
          decisionBadge: 'SUM < 0 -> L += 1',
          why: `Total ${total} < 0. Increase sum by stepping L forward (+1).`,
        });
        l += 1;
      } else if (total > 0) {
        steps.push({
          type: 'array',
          array: nums,
          pointers: [
            { index: i, label: 'i', color: 'emerald' },
            { index: l, label: 'L', color: 'teal' },
            { index: r, label: 'R', color: 'amber' },
          ],
          highlights: { active: [i, l, r] },
          metrics: { Sum: `${nums[i]}+${nums[l]}+${nums[r]}=${total}`, Found: res.length },
          decisionBadge: 'SUM > 0 -> R -= 1',
          why: `Total ${total} > 0. Decrease sum by stepping R backward (-1).`,
        });
        r -= 1;
      } else {
        const trip = [nums[i], nums[l], nums[r]];
        res.push(trip);
        steps.push({
          type: 'array',
          array: nums,
          pointers: [
            { index: i, label: 'i', color: 'emerald' },
            { index: l, label: 'L', color: 'emerald' },
            { index: r, label: 'R', color: 'emerald' },
          ],
          highlights: { settled: [i, l, r] },
          metrics: { TripletHit: `[${trip.join(',')}]`, TotalFound: res.length },
          decisionBadge: 'TRIPLET HIT!',
          why: `Found [${trip.join(', ')}] summing to 0! Advance L & R inward and skip any duplicate L values to keep searching for more pairs with anchor i=${i}.`,
        });
        l += 1;
        r -= 1;
        while (l < r && nums[l] === nums[l - 1]) {
          l += 1;
        }
      }
    }
  }

  steps.push({
    type: 'array',
    array: nums,
    pointers: [],
    highlights: {},
    metrics: { Result: JSON.stringify(res), Count: res.length },
    decisionBadge: 'COMPLETE',
    why: `Finished all anchors! Unique zero-sum triplets: ${JSON.stringify(res)}.`,
  });
  return steps;
}

// 9. 4Sum
function stepsFourSum(input) {
  const nums = [...(input.nums || [1, 0, -1, 0, -2, 2])].sort((a, b) => a - b);
  const target = input.target ?? 0;
  const n = nums.length;
  const steps = [];
  const res = [];

  steps.push({
    type: 'array',
    array: nums,
    pointers: [],
    highlights: {},
    metrics: { Target: target, Sorted: `[${nums.join(',')}]` },
    decisionBadge: 'SORT FIRST',
    why: `Sort nums ascending: [${nums.join(', ')}]. We lock two outer anchors (i, j) and sweep inner (L, R) for target ${target}.`,
  });

  for (let i = 0; i < n - 3; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    if (nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3] > target) {
      steps.push({
        type: 'array',
        array: nums,
        pointers: [{ index: i, label: 'i', color: 'rose' }],
        highlights: { conflict: [i] },
        metrics: { MinPossible: nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3], Target: target },
        decisionBadge: 'PRUNE MIN4 > TARGET',
        why: `Smallest 4 elements starting at i=${i} already exceed target ${target}. Break cleanly!`,
      });
      break;
    }
    if (nums[i] + nums[n - 3] + nums[n - 2] + nums[n - 1] < target) continue;

    for (let j = i + 1; j < n - 2; j++) {
      if (j > i + 1 && nums[j] === nums[j - 1]) continue;
      if (nums[i] + nums[j] + nums[j + 1] + nums[j + 2] > target) break;
      if (nums[i] + nums[j] + nums[n - 2] + nums[n - 1] < target) continue;

      let l = j + 1;
      let r = n - 1;
      while (l < r) {
        const total = nums[i] + nums[j] + nums[l] + nums[r];
        if (total < target) {
          steps.push({
            type: 'array',
            array: nums,
            pointers: [
              { index: i, label: 'i', color: 'emerald' },
              { index: j, label: 'j', color: 'emerald' },
              { index: l, label: 'L', color: 'teal' },
              { index: r, label: 'R', color: 'amber' },
            ],
            highlights: { active: [i, j, l, r] },
            metrics: { Sum: total, Target: target },
            decisionBadge: 'L += 1',
            why: `Anchors (${nums[i]}, ${nums[j]}) + (${nums[l]}, ${nums[r]}) = ${total} < ${target}. Advance L += 1.`,
          });
          l += 1;
        } else if (total > target) {
          steps.push({
            type: 'array',
            array: nums,
            pointers: [
              { index: i, label: 'i', color: 'emerald' },
              { index: j, label: 'j', color: 'emerald' },
              { index: l, label: 'L', color: 'teal' },
              { index: r, label: 'R', color: 'amber' },
            ],
            highlights: { active: [i, j, l, r] },
            metrics: { Sum: total, Target: target },
            decisionBadge: 'R -= 1',
            why: `Anchors (${nums[i]}, ${nums[j]}) + (${nums[l]}, ${nums[r]}) = ${total} > ${target}. Retreat R -= 1.`,
          });
          r -= 1;
        } else {
          const quad = [nums[i], nums[j], nums[l], nums[r]];
          res.push(quad);
          steps.push({
            type: 'array',
            array: nums,
            pointers: [
              { index: i, label: 'i', color: 'emerald' },
              { index: j, label: 'j', color: 'emerald' },
              { index: l, label: 'L', color: 'emerald' },
              { index: r, label: 'R', color: 'emerald' },
            ],
            highlights: { settled: [i, j, l, r] },
            metrics: { Hit: `[${quad.join(',')}]`, TotalHits: res.length },
            decisionBadge: 'QUADRUPLET HIT!',
            why: `Hit [${quad.join(', ')}] == ${target}! Move L & R inward and skip duplicate L values.`,
          });
          l += 1;
          r -= 1;
          while (l < r && nums[l] === nums[l - 1]) l += 1;
        }
      }
    }
  }

  steps.push({
    type: 'array',
    array: nums,
    pointers: [],
    highlights: {},
    metrics: { Result: JSON.stringify(res), Count: res.length },
    decisionBadge: 'COMPLETE',
    why: `All unique quadruplets collected: ${JSON.stringify(res)}.`,
  });
  return steps;
}

// 10. Rotate Array
function stepsRotateArray(input) {
  const nums = [...(input.nums || [1, 2, 3, 4, 5, 6, 7])];
  const n = nums.length;
  const rawK = input.k ?? 3;
  const k = n > 0 ? rawK % n : 0;
  const steps = [];

  steps.push({
    type: 'array',
    array: [...nums],
    pointers: [],
    highlights: {},
    metrics: { Raw_k: rawK, Effective_k: `${rawK} % ${n} = ${k}` },
    decisionBadge: 'NORMALIZE k',
    why: `Normalize k = ${rawK} % ${n} = ${k}. Now run 3 in-place mirror reversals: [0..${n - 1}], [0..${k - 1}], and [${k}..${n - 1}].`,
  });

  if (n <= 1 || k === 0) {
    steps.push({
      type: 'array',
      array: [...nums],
      pointers: [],
      highlights: { settled: nums.map((_, i) => i) },
      metrics: { Result: `[${nums.join(', ')}]` },
      decisionBadge: 'NO-OP DONE',
      why: `k % n == 0, so array remains unchanged.`,
    });
    return steps;
  }

  const runReverse = (lStart, rStart, phaseName) => {
    let l = lStart;
    let r = rStart;
    while (l < r) {
      [nums[l], nums[r]] = [nums[r], nums[l]];
      steps.push({
        type: 'array',
        array: [...nums],
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { active: [l, r] },
        metrics: { Phase: phaseName, Swapped: `idx ${l} ↔ ${r}` },
        decisionBadge: phaseName,
        why: `${phaseName}: swap nums[${l}] and nums[${r}] inward until slice [${lStart}..${rStart}] is inverted.`,
      });
      l += 1;
      r -= 1;
    }
  };

  runReverse(0, n - 1, '1. REVERSE ALL');
  runReverse(0, k - 1, `2. REVERSE [0..${k - 1}]`);
  runReverse(k, n - 1, `3. REVERSE [${k}..${n - 1}]`);

  steps.push({
    type: 'array',
    array: [...nums],
    pointers: [],
    highlights: { settled: nums.map((_, i) => i) },
    metrics: { Result: `[${nums.join(', ')}]`, Space: 'O(1)' },
    decisionBadge: 'ROTATED IN-PLACE',
    why: `Three two-pointer mirror flips rotated the array right by ${k} steps in O(n) time and O(1) space!`,
  });
  return steps;
}

// 11. Container With Most Water
function stepsContainerMostWater(input) {
  const height = [...(input.height || input.nums || [1, 8, 6, 2, 5, 4, 8, 3, 7])];
  const steps = [];
  let l = 0;
  let r = height.length - 1;
  let bestArea = 0;
  let bestPair = [l, r];

  steps.push({
    type: 'bars',
    array: height,
    pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
    highlights: { bestPair: [l, r] },
    metrics: { BestArea: 0, Width: r - l },
    decisionBadge: 'INIT MAX WIDTH',
    why: `Start at the widest possible span (L=0, R=${r}). Any inward step shrinks width, so we MUST discard whichever wall is SHORTER to have any chance at a bigger container.`,
  });

  while (l < r) {
    const w = r - l;
    const h = Math.min(height[l], height[r]);
    const area = w * h;
    const improved = area > bestArea;
    if (improved) {
      bestArea = area;
      bestPair = [l, r];
    }

    const moveLeft = height[l] < height[r];
    steps.push({
      type: 'bars',
      array: height,
      pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
      highlights: { container: [l, r], containerHeight: h, bestPair: [...bestPair] },
      metrics: {
        Area: `${w} × min(${height[l]},${height[r]}) = ${area}`,
        BestArea: bestArea,
      },
      decisionBadge: improved
        ? `NEW BEST (${area})! ${moveLeft ? 'L += 1' : 'R -= 1'}`
        : moveLeft
        ? 'HEIGHT[L] SHORTER -> L += 1'
        : 'HEIGHT[R] SHORTER -> R -= 1',
      why: moveLeft
        ? `Area = ${w} × ${h} = ${area}. Since height[L]=${height[l]} < height[R]=${height[r]}, moving R inward can only shrink width while height stays capped <= ${height[l]}. Discard bottleneck L += 1!`
        : `Area = ${w} × ${h} = ${area}. Since height[R]=${height[r]} <= height[L]=${height[l]}, moving L inward can never beat ${area}. Discard bottleneck R -= 1!`,
    });

    if (moveLeft) l += 1;
    else r -= 1;
  }

  steps.push({
    type: 'bars',
    array: height,
    pointers: [],
    highlights: {
      container: bestPair,
      containerHeight: Math.min(height[bestPair[0]], height[bestPair[1]]),
      bestPair,
    },
    metrics: { MaxWaterArea: bestArea, BestWalls: `(${bestPair[0]}, ${bestPair[1]})` },
    decisionBadge: `MAX AREA = ${bestArea}`,
    why: `Pointers met! Maximum container area is ${bestArea} between indices ${bestPair[0]} and ${bestPair[1]}.`,
  });
  return steps;
}

// 12. Boats to Save People
function stepsBoatsToSavePeople(input) {
  const people = [...(input.people || [3, 2, 2, 1])].sort((a, b) => a - b);
  const limit = input.limit ?? 3;
  const steps = [];
  let l = 0;
  let r = people.length - 1;
  let boats = 0;
  const boarded = new Set();

  steps.push({
    type: 'array',
    array: people,
    pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
    highlights: { settled: [] },
    metrics: { Limit: limit, BoatsUsed: 0 },
    decisionBadge: 'SORT WEIGHTS',
    why: `Sort weights: [${people.join(', ')}]. Pair the HEAVIEST survivor (R) with the LIGHTEST survivor (L) whenever their sum <= ${limit}.`,
  });

  while (l <= r) {
    boats += 1;
    if (l === r) {
      boarded.add(r);
      steps.push({
        type: 'array',
        array: people,
        pointers: [{ index: r, label: 'L=R', color: 'emerald' }],
        highlights: { settled: Array.from(boarded) },
        metrics: { Boat: `#${boats}`, Load: `${people[r]} <= ${limit}`, BoatsUsed: boats },
        decisionBadge: 'LAST SURVIVOR SOLO',
        why: `One survivor left at index ${r} (weight ${people[r]}). Load onto boat #${boats}.`,
      });
      r -= 1;
    } else if (people[l] + people[r] <= limit) {
      boarded.add(l);
      boarded.add(r);
      steps.push({
        type: 'array',
        array: people,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { settled: Array.from(boarded), active: [l, r] },
        metrics: { Boat: `#${boats}`, Load: `${people[l]} + ${people[r]} = ${people[l] + people[r]} <= ${limit}`, BoatsUsed: boats },
        decisionBadge: 'PAIR BOTH (L+1, R-1)',
        why: `Lightest (${people[l]}) + Heaviest (${people[r]}) = ${people[l] + people[r]} <= ${limit}. Both share boat #${boats}! Advance L += 1 and R -= 1.`,
      });
      l += 1;
      r -= 1;
    } else {
      boarded.add(r);
      steps.push({
        type: 'array',
        array: people,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { settled: Array.from(boarded), active: [r] },
        metrics: { Boat: `#${boats}`, Load: `${people[l]} + ${people[r]} = ${people[l] + people[r]} > ${limit}`, BoatsUsed: boats },
        decisionBadge: 'HEAVY SOLO (R-1)',
        why: `Even with the lightest person (${people[l]}), ${people[r]} exceeds limit ${limit}! So ${people[r]} cannot share with anyone—send R solo in boat #${boats} and decrement R -= 1.`,
      });
      r -= 1;
    }
  }

  steps.push({
    type: 'array',
    array: people,
    pointers: [],
    highlights: { settled: people.map((_, i) => i) },
    metrics: { MinBoats: boats, Limit: limit },
    decisionBadge: `TOTAL BOATS = ${boats}`,
    why: `All survivors evacuated in minimum ${boats} boats!`,
  });
  return steps;
}

// 13. Trapping Rain Water
function stepsTrappingRainWater(input) {
  const height = [...(input.height || input.nums || [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])];
  const steps = [];
  if (height.length === 0) return steps;

  let l = 0;
  let r = height.length - 1;
  let leftMax = height[l];
  let rightMax = height[r];
  let water = 0;
  const waterBars = Array(height.length).fill(0);

  steps.push({
    type: 'bars',
    array: height,
    waterBars: [...waterBars],
    pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
    highlights: {},
    metrics: { leftMax, rightMax, TotalWater: 0 },
    decisionBadge: 'INIT TWO WALLS',
    why: `Track leftMax=${leftMax} and rightMax=${rightMax}. Whichever side has the LOWER max wall locks in the exact trapped water ceiling on that side!`,
  });

  while (l < r) {
    if (leftMax < rightMax) {
      l += 1;
      leftMax = Math.max(leftMax, height[l]);
      const added = leftMax - height[l];
      waterBars[l] = added;
      water += added;
      steps.push({
        type: 'bars',
        array: height,
        waterBars: [...waterBars],
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { active: [l] },
        metrics: { leftMax, rightMax, AddedHere: added, TotalWater: water },
        decisionBadge: `leftMax < rightMax -> L=${l} (+${added})`,
        why: `Because previous leftMax <= rightMax (${rightMax}), the right side already walls in at least ${leftMax}. Updating leftMax=${leftMax} traps ${leftMax} - ${height[l]} = ${added} water at index ${l}!`,
      });
    } else {
      r -= 1;
      rightMax = Math.max(rightMax, height[r]);
      const added = rightMax - height[r];
      waterBars[r] = added;
      water += added;
      steps.push({
        type: 'bars',
        array: height,
        waterBars: [...waterBars],
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { active: [r] },
        metrics: { leftMax, rightMax, AddedHere: added, TotalWater: water },
        decisionBadge: `rightMax <= leftMax -> R=${r} (+${added})`,
        why: `Because rightMax <= leftMax (${leftMax}), the left side guarantees ceiling >= ${rightMax}. Updating rightMax=${rightMax} traps ${rightMax} - ${height[r]} = ${added} water at index ${r}!`,
      });
    }
  }

  steps.push({
    type: 'bars',
    array: height,
    waterBars: [...waterBars],
    pointers: [],
    highlights: {},
    metrics: { TotalWaterTrapped: water, Space: 'O(1)' },
    decisionBadge: `TOTAL WATER = ${water}`,
    why: `Pointers met! Total rainwater trapped across all columns: ${water} units in O(n) time and O(1) space.`,
  });
  return steps;
}

// Generalized Interactive Trace Engines for All 18 Categories
function stepsBinarySearchTrace(input) {
  const nums = [...(input.nums || [-1, 0, 3, 5, 9, 12])].sort((a, b) => a - b);
  const target = input.target ?? 9;
  const steps = [];
  let l = 0, r = nums.length - 1;
  const skipped = new Set();

  steps.push({
    type: 'array',
    array: nums,
    pointers: [{ index: l, label: 'L', color: 'teal' }, { index: r, label: 'R', color: 'amber' }],
    highlights: {},
    metrics: { Target: target, SearchRange: `[${l}..${r}]` },
    decisionBadge: 'INIT BOUNDS',
    why: `Set search bounds L=0, R=${r}. Every probe halves the active candidate interval.`,
  });

  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    if (nums[mid] === target) {
      steps.push({
        type: 'array',
        array: nums,
        pointers: [{ index: mid, label: 'MID', color: 'emerald' }],
        highlights: { settled: [mid], skipped: Array.from(skipped) },
        metrics: { FoundIndex: mid, Value: nums[mid] },
        decisionBadge: `FOUND AT ${mid}`,
        why: `nums[${mid}] == ${target}! Target located in O(log n) steps.`,
      });
      return steps;
    } else if (nums[mid] < target) {
      for (let k = l; k <= mid; k++) skipped.add(k);
      steps.push({
        type: 'array',
        array: nums,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: mid, label: 'MID', color: 'rose' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { active: [mid], skipped: Array.from(skipped) },
        metrics: { MidVal: `${nums[mid]} < ${target}`, NextRange: `[${mid + 1}..${r}]` },
        decisionBadge: 'DISCARD LEFT HALF',
        why: `nums[${mid}] (${nums[mid]}) < ${target}, so the left half [0..${mid}] cannot contain target. Set L = ${mid + 1}.`,
      });
      l = mid + 1;
    } else {
      for (let k = mid; k <= r; k++) skipped.add(k);
      steps.push({
        type: 'array',
        array: nums,
        pointers: [{ index: l, label: 'L', color: 'teal' }, { index: mid, label: 'MID', color: 'rose' }, { index: r, label: 'R', color: 'amber' }],
        highlights: { active: [mid], skipped: Array.from(skipped) },
        metrics: { MidVal: `${nums[mid]} > ${target}`, NextRange: `[${l}..${mid - 1}]` },
        decisionBadge: 'DISCARD RIGHT HALF',
        why: `nums[${mid}] (${nums[mid]}) > ${target}, so the right half [${mid}..${r}] is impossible. Set R = ${mid - 1}.`,
      });
      r = mid - 1;
    }
  }

  steps.push({
    type: 'array',
    array: nums,
    pointers: [],
    highlights: { skipped: Array.from(skipped) },
    metrics: { Result: -1 },
    decisionBadge: 'NOT FOUND (-1)',
    why: `Bounds crossed (L > R) — target ${target} does not exist in array.`,
  });
  return steps;
}

function stepsSlidingWindowTrace(input) {
  const arr = input.s ? String(input.s).split('') : (input.nums || ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b']);
  const steps = [];
  const seen = new Map();
  let l = 0, best = 0;

  steps.push({
    type: 'array',
    array: arr,
    pointers: arr.length ? [{ index: 0, label: 'L=R', color: 'teal' }] : [],
    highlights: {},
    metrics: { Window: '[0..0]', BestLen: 0 },
    decisionBadge: 'INIT WINDOW',
    why: 'Expand R right to grow valid window; whenever a constraint conflict occurs, advance L forward.',
  });

  for (let r = 0; r < arr.length; r++) {
    const ch = arr[r];
    if (seen.has(ch) && seen.get(ch) >= l) {
      const oldL = l;
      l = seen.get(ch) + 1;
      steps.push({
        type: 'array',
        array: arr,
        pointers: [{ index: l, label: 'L', color: 'amber' }, { index: r, label: 'R', color: 'teal' }],
        highlights: { conflict: [r], active: Array.from({ length: r - l + 1 }, (_, k) => l + k) },
        metrics: { Duplicate: `'${ch}'`, ShiftedL: `${oldL} -> ${l}`, BestLen: best },
        decisionBadge: 'SHRINK LEFT',
        why: `'${ch}' already inside window at index ${seen.get(ch)}. Jump L past previous occurrence to ${l} to restore uniqueness!`,
      });
    }
    seen.set(ch, r);
    best = Math.max(best, r - l + 1);
    steps.push({
      type: 'array',
      array: arr,
      pointers: [{ index: l, label: 'L', color: 'amber' }, { index: r, label: 'R', color: 'teal' }],
      highlights: { settled: Array.from({ length: r - l + 1 }, (_, k) => l + k) },
      metrics: { WindowLen: r - l + 1, BestLen: best },
      decisionBadge: `VALID [${l}..${r}]`,
      why: `Window [${l}..${r}] holds unique elements of length ${r - l + 1}. Best so far = ${best}.`,
    });
  }
  return steps;
}

function stepsStackTrace(input) {
  const tokens = input.s ? String(input.s).split('') : (input.nums || ['(', '[', ']', '{', '}', ')']);
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const steps = [];
  const stack = [];

  steps.push({
    type: 'array',
    array: tokens,
    pointers: tokens.length ? [{ index: 0, label: 'CUR', color: 'teal' }] : [],
    highlights: {},
    metrics: { Stack: '[]' },
    decisionBadge: 'INIT STACK',
    why: 'Scan tokens left-to-right; push open contexts onto LIFO stack and match/pop on closing symbols.',
  });

  for (let i = 0; i < tokens.length; i++) {
    const ch = String(tokens[i]);
    if (ch in pairs) {
      const top = stack[stack.length - 1];
      if (!stack.length || top !== pairs[ch]) {
        steps.push({
          type: 'array',
          array: tokens,
          pointers: [{ index: i, label: 'CUR', color: 'rose' }],
          highlights: { conflict: [i] },
          metrics: { Stack: JSON.stringify(stack), Mismatch: ch },
          decisionBadge: 'MISMATCH',
          why: `Expected '${pairs[ch]}' at top of stack, found '${top ?? 'EMPTY'}'. Invalid nesting!`,
        });
        return steps;
      }
      stack.pop();
      steps.push({
        type: 'array',
        array: tokens,
        pointers: [{ index: i, label: 'CUR', color: 'emerald' }],
        highlights: { settled: [i] },
        metrics: { Stack: JSON.stringify(stack), Matched: `${top}${ch}` },
        decisionBadge: 'POP MATCH',
        why: `'${ch}' matches stack top '${top}'! Pop from stack.`,
      });
    } else {
      stack.push(ch);
      steps.push({
        type: 'array',
        array: tokens,
        pointers: [{ index: i, label: 'CUR', color: 'teal' }],
        highlights: { active: [i] },
        metrics: { Stack: JSON.stringify(stack) },
        decisionBadge: 'PUSH',
        why: `Push '${ch}' onto stack top to await its closing match.`,
      });
    }
  }
  return steps;
}

function stepsDpTableTrace(input) {
  const nums = (input.nums || [2, 7, 9, 3, 1]).map(Number);
  const steps = [];
  const dp = Array(nums.length).fill(0);
  steps.push({
    type: 'array',
    array: nums,
    pointers: nums.length ? [{ index: 0, label: 'i', color: 'teal' }] : [],
    highlights: {},
    metrics: { DP_Table: JSON.stringify(dp) },
    decisionBadge: 'INIT DP STATE',
    why: 'Compute optimal DP state incrementally from left to right so every index reuses finalized subproblems.',
  });
  for (let i = 0; i < nums.length; i++) {
    const take = nums[i] + (i >= 2 ? dp[i - 2] : 0);
    const skip = i >= 1 ? dp[i - 1] : 0;
    dp[i] = Math.max(take, skip);
    steps.push({
      type: 'array',
      array: dp.slice(),
      pointers: [{ index: i, label: `dp[${i}]`, color: 'emerald' }],
      highlights: { settled: Array.from({ length: i + 1 }, (_, k) => k) },
      metrics: { InputVal: nums[i], Choice: `max(${skip}, ${take}) = ${dp[i]}` },
      decisionBadge: `DP[${i}] = ${dp[i]}`,
      why: `At index ${i} (val ${nums[i]}): best state is max(skip=${skip}, take=${take}) = ${dp[i]}.`,
    });
  }
  return steps;
}

function stepsHashTrace(input) {
  const arr = (input.nums || [2, 7, 11, 15]).map((x) => (Number.isNaN(Number(x)) ? x : Number(x)));
  const seen = new Map();
  const steps = [];
  steps.push({
    type: 'array',
    array: arr,
    pointers: arr.length ? [{ index: 0, label: 'i', color: 'teal' }] : [],
    highlights: {},
    metrics: { HashMapSize: 0 },
    decisionBadge: 'INIT HASH TABLE',
    why: 'Scan sequence once, recording values/frequencies in O(1) hash lookup table.',
  });
  for (let i = 0; i < arr.length; i++) {
    const val = arr[i];
    const count = (seen.get(val) || 0) + 1;
    seen.set(val, count);
    steps.push({
      type: 'array',
      array: arr,
      pointers: [{ index: i, label: 'i', color: 'teal' }],
      highlights: { settled: Array.from({ length: i + 1 }, (_, k) => k), active: [i] },
      metrics: { Key: val, Count: count, MapEntries: seen.size },
      decisionBadge: count > 1 ? 'DUPLICATE / HIT' : 'RECORD IN MAP',
      why: `Index ${i} value ${val}: hash bucket updated in O(1) (count=${count}).`,
    });
  }
  return steps;
}

function stepsGenericTrace(input) {
  const arr = input?.nums || (input?.s ? String(input.s).split('') : [1, 2, 3, 4, 5]);
  const steps = [];
  steps.push({
    type: 'array',
    array: arr,
    pointers: arr.length ? [{ index: 0, label: 'CUR', color: 'teal' }] : [],
    highlights: {},
    metrics: { Elements: arr.length },
    decisionBadge: 'INIT STATE',
    why: 'Initialize structure state and traverse elements deterministically.',
  });
  for (let i = 0; i < arr.length; i++) {
    steps.push({
      type: 'array',
      array: arr,
      pointers: [{ index: i, label: 'CUR', color: 'teal' }],
      highlights: { settled: Array.from({ length: i + 1 }, (_, k) => k), active: [i] },
      metrics: { Index: i, Value: String(arr[i]) },
      decisionBadge: `STEP ${i + 1}`,
      why: `Process element at index ${i} (${String(arr[i])}) updating algorithm state invariant.`,
    });
  }
  return steps;
}
