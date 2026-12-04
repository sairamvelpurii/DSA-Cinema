import React, { useState } from 'react';
import { RotateCcw, Plus, Minus, Eye, HelpCircle, ArrowRight } from 'lucide-react';

export default function DataStructureVisualizer({ ds }) {
  const type = ds.interactiveType;
  const [inputVal, setInputVal] = useState('42');
  const [extraVal, setExtraVal] = useState('1');
  const [log, setLog] = useState(ds.interactiveConfig?.description || 'Try interactive operations below.');

  // Linear state
  const [items, setItems] = useState(() =>
    Array.isArray(ds.interactiveConfig?.defaultData) ? [...ds.interactiveConfig.defaultData] : [10, 20, 30, 40]
  );

  // Tree state
  const [treeNodes, setTreeNodes] = useState(() =>
    Array.isArray(ds.interactiveConfig?.defaultData) ? [...ds.interactiveConfig.defaultData] : [15, 8, 22, 4, 12, 18, 28]
  );
  const [traversalOrder, setTraversalOrder] = useState([]);

  // Graph BFS/DFS state
  const [graphVisited, setGraphVisited] = useState([]);

  // Matrix state
  const [matrix, setMatrix] = useState(() =>
    Array.isArray(ds.interactiveConfig?.defaultData?.[0])
      ? ds.interactiveConfig.defaultData.map((r) => [...r])
      : [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
        ]
  );

  // DSU parent array state
  const [dsuParent, setDsuParent] = useState([0, 1, 2, 3, 4, 5]);

  // Hash Map buckets state
  const [hashBuckets, setHashBuckets] = useState(() => {
    const def = ds.interactiveConfig?.defaultData;
    if (Array.isArray(def) && typeof def[0] === 'object') return def;
    return [
      { k: 'A', v: 12 },
      { k: 'B', v: 25 },
      { k: 'C', v: 40 },
    ];
  });

  const numVal = Number.isNaN(Number(inputVal)) ? inputVal : Number(inputVal);

  const resetAll = () => {
    setItems(
      Array.isArray(ds.interactiveConfig?.defaultData)
        ? [...ds.interactiveConfig.defaultData]
        : [10, 20, 30, 40]
    );
    setTreeNodes(
      Array.isArray(ds.interactiveConfig?.defaultData)
        ? [...ds.interactiveConfig.defaultData]
        : [15, 8, 22, 4, 12, 18, 28]
    );
    setTraversalOrder([]);
    setGraphVisited([]);
    setDsuParent([0, 1, 2, 3, 4, 5]);
    setMatrix([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    setLog('Reset to default initial state.');
  };

  // ---------------- STACK ----------------
  if (type === 'stack') {
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-24 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm font-mono text-white"
            placeholder="Value"
          />
          <button
            type="button"
            onClick={() => {
              const next = [...items, numVal];
              setItems(next);
              setLog(`Push(${numVal}) -> O(1) appended to TOP.`);
            }}
            className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Push
          </button>
          <button
            type="button"
            onClick={() => {
              if (!items.length) return setLog('Stack Underflow! Stack is empty.');
              const top = items[items.length - 1];
              setItems(items.slice(0, -1));
              setLog(`Pop() removed ${top} from TOP in O(1).`);
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-medium inline-flex items-center gap-1"
          >
            <Minus className="w-3.5 h-3.5" /> Pop
          </button>
          <button
            type="button"
            onClick={() =>
              setLog(items.length ? `Peek(): TOP = ${items[items.length - 1]}` : 'Peek(): Stack is EMPTY')
            }
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs inline-flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" /> Peek
          </button>
          <button
            type="button"
            onClick={() => setLog(`Is Empty? ${items.length === 0 ? 'TRUE (size 0)' : `FALSE (size ${items.length})`}`)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs inline-flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" /> Is Empty
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs inline-flex items-center gap-1">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="flex flex-col-reverse items-center gap-1.5 min-h-[150px] justify-start py-3 border border-dashed border-slate-800 rounded-xl bg-slate-950/60">
          {items.length === 0 ? (
            <span className="text-xs font-mono text-slate-500 my-auto">[ Empty Stack ]</span>
          ) : (
            items.map((x, idx) => {
              const isTop = idx === items.length - 1;
              return (
                <div
                  key={`${idx}-${x}`}
                  className={`w-40 py-2 rounded-lg border text-center font-mono text-sm font-bold transition-all ${
                    isTop
                      ? 'bg-teal-500/20 border-teal-400 text-teal-200 shadow-glow-teal'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  {String(x)} {isTop && <span className="text-[10px] text-amber-300 ml-1">← TOP</span>}
                </div>
              );
            })
          )}
        </div>
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  // ---------------- QUEUE / DEQUE ----------------
  if (type === 'queue' || type === 'deque') {
    const isDeque = type === 'deque';
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-24 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm font-mono text-white"
          />
          {isDeque && (
            <button
              type="button"
              onClick={() => {
                setItems([numVal, ...items]);
                setLog(`Push Front(${numVal}) added at FRONT in O(1).`);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-medium"
            >
              + Push Front
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setItems([...items, numVal]);
              setLog(`${isDeque ? 'Push Back' : 'Enqueue'}(${numVal}) added at REAR in O(1).`);
            }}
            className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
          >
            + {isDeque ? 'Push Back' : 'Enqueue'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!items.length) return setLog('Empty!');
              setLog(`${isDeque ? 'Pop Front' : 'Dequeue'}() removed ${items[0]} from FRONT in O(1).`);
              setItems(items.slice(1));
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-medium"
          >
            - {isDeque ? 'Pop Front' : 'Dequeue'}
          </button>
          {isDeque && (
            <button
              type="button"
              onClick={() => {
                if (!items.length) return setLog('Empty!');
                setLog(`Pop Back() removed ${items[items.length - 1]} from REAR in O(1).`);
                setItems(items.slice(0, -1));
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs"
            >
              - Pop Back
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setLog(items.length ? `Front = ${items[0]} | Rear = ${items[items.length - 1]}` : 'Empty!')
            }
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs"
          >
            Inspect Front & Rear
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-h-[84px] p-4 border border-dashed border-slate-800 rounded-xl bg-slate-950/60">
          <span className="text-[11px] font-mono text-amber-300 mr-1">FRONT →</span>
          {items.length === 0 ? (
            <span className="text-xs font-mono text-slate-500">[ Empty ]</span>
          ) : (
            items.map((x, idx) => (
              <div
                key={`${idx}-${x}`}
                className={`px-3.5 py-2 rounded-lg border font-mono text-sm font-bold ${
                  idx === 0
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : idx === items.length - 1
                    ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                    : 'bg-slate-900 border-slate-700 text-slate-200'
                }`}
              >
                {String(x)}
              </div>
            ))
          )}
          <span className="text-[11px] font-mono text-teal-300 ml-1">← REAR</span>
        </div>
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  // ---------------- LINKED LIST ----------------
  if (type === 'linked-list') {
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-20 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm font-mono text-white"
          />
          <button
            type="button"
            onClick={() => {
              setItems([numVal, ...items]);
              setLog(`Prepend(${numVal}): newNode.next = head; head = newNode in O(1).`);
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs"
          >
            + Prepend Head
          </button>
          <button
            type="button"
            onClick={() => {
              setItems([...items, numVal]);
              setLog(`Append(${numVal}) linked at tail.`);
            }}
            className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
          >
            + Append Tail
          </button>
          <button
            type="button"
            onClick={() => {
              setItems([...items].reverse());
              setLog('Reversed `.next` pointers iteratively in O(n) time and O(1) space!');
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-teal-300 text-xs font-medium"
          >
            Reverse Pointers
          </button>
          <button
            type="button"
            onClick={() => {
              if (!items.length) return;
              setItems(items.slice(0, -1));
              setLog('Deleted tail node.');
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-200 text-xs"
          >
            Delete Tail
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 py-4 overflow-x-auto">
          <span className="text-xs font-mono text-amber-300">head →</span>
          {items.map((x, idx) => (
            <React.Fragment key={`${idx}-${x}`}>
              <div className="flex items-center rounded-lg border border-teal-500/50 bg-slate-900 overflow-hidden">
                <span className="px-3 py-2 font-mono text-sm font-bold text-white">{String(x)}</span>
                <span className="px-2 py-2 bg-teal-500/15 text-[10px] font-mono text-teal-300 border-l border-slate-700">
                  {ds.slug.includes('doubly') ? '⇄' : 'next'}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
            </React.Fragment>
          ))}
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-rose-300">
            None
          </span>
        </div>
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  // ---------------- BINARY TREE / BST / AVL ----------------
  if (type === 'tree') {
    const sorted = [...treeNodes].sort((a, b) => a - b);
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-20 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm font-mono text-white"
          />
          <button
            type="button"
            onClick={() => {
              const v = Number(inputVal);
              if (Number.isNaN(v)) return;
              if (!treeNodes.includes(v)) {
                setTreeNodes([...treeNodes, v]);
                setLog(`Inserted node ${v}.`);
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
          >
            + Insert Node
          </button>
          <button
            type="button"
            onClick={() => {
              setTraversalOrder(sorted);
              setLog(`Inorder (L -> Root -> R): [${sorted.join(', ')}] — strictly sorted in a BST!`);
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs"
          >
            Inorder Traversal
          </button>
          <button
            type="button"
            onClick={() => {
              setTraversalOrder([...treeNodes]);
              setLog(`BFS Level Order: [${treeNodes.join(', ')}]`);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs"
          >
            BFS Level Order
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
            Reset
          </button>
        </div>

        {/* Clean SVG tree render for up to 7 balanced nodes */}
        <svg viewBox="0 0 560 190" className="w-full h-44 bg-slate-950/60 rounded-xl border border-slate-800">
          {treeNodes.slice(0, 7).map((val, idx) => {
            const coords = [
              [280, 32],
              [145, 92],
              [415, 92],
              [78, 152],
              [212, 152],
              [348, 152],
              [482, 152],
            ];
            const [cx, cy] = coords[idx];
            const parentIdx = idx > 0 ? Math.floor((idx - 1) / 2) : -1;
            const pCoord = parentIdx >= 0 ? coords[parentIdx] : null;
            return (
              <g key={`${idx}-${val}`}>
                {pCoord && (
                  <line x1={pCoord[0]} y1={pCoord[1]} x2={cx} y2={cy} stroke="#334155" strokeWidth="2" />
                )}
                <circle cx={cx} cy={cy} r="19" fill="#0F172A" stroke="#2DD4BF" strokeWidth="2" />
                <text x={cx} y={cy + 5} textAnchor="middle" fill="#F8FAFC" fontSize="13" fontFamily="monospace">
                  {val}
                </text>
              </g>
            );
          })}
        </svg>
        {traversalOrder.length > 0 && (
          <div className="text-xs font-mono text-amber-300">Output: [{traversalOrder.join(' → ')}]</div>
        )}
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  // ---------------- HEAP / PRIORITY QUEUE ----------------
  if (type === 'heap') {
    const sortedMin = [...items].sort((a, b) => Number(a) - Number(b));
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-20 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm font-mono text-white"
          />
          <button
            type="button"
            onClick={() => {
              const v = Number(inputVal);
              if (Number.isNaN(v)) return;
              const next = [...sortedMin, v].sort((a, b) => Number(a) - Number(b));
              setItems(next);
              setLog(`heappush(${v}) sifted up in O(log n). Current Min root = ${next[0]}.`);
            }}
            className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
          >
            + Push
          </button>
          <button
            type="button"
            onClick={() => {
              if (!sortedMin.length) return setLog('Heap empty!');
              const minVal = sortedMin[0];
              setItems(sortedMin.slice(1));
              setLog(`heappop() extracted minimum ${minVal} in O(log n)!`);
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs"
          >
            Extract Min
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 py-2">
          {sortedMin.map((x, idx) => (
            <div
              key={`${idx}-${x}`}
              className={`px-3 py-2 rounded-lg border font-mono text-sm font-bold ${
                idx === 0 ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
            >
              {x} {idx === 0 && <span className="text-[10px] ml-1">MIN ROOT</span>}
            </div>
          ))}
        </div>
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  // ---------------- MATRIX ----------------
  if (type === 'matrix') {
    const transpose = () => {
      const n = matrix.length;
      const next = matrix.map((r, ri) => r.map((_, ci) => matrix[ci][ri]));
      setMatrix(next);
      setLog('Transposed across main diagonal (matrix[r][c] <-> matrix[c][r]).');
    };
    const flipRows = () => {
      setMatrix(matrix.map((r) => [...r].reverse()));
      setLog('Reversed every row — Transpose + Flip Rows = 90° Clockwise Rotation!');
    };
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={transpose} className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs">
            Transpose
          </button>
          <button type="button" onClick={flipRows} className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs">
            Flip Rows
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
            Reset
          </button>
        </div>
        <div className="inline-grid grid-cols-3 gap-2">
          {matrix.flatMap((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className="w-14 h-14 rounded-lg bg-slate-900 border border-teal-500/40 flex items-center justify-center font-mono text-base font-bold text-white"
              >
                {val}
              </div>
            ))
          )}
        </div>
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  // ---------------- GRAPH / DSU / HASH / TRIE / DEFAULT ----------------
  if (type === 'graph') {
    const nodes = [0, 1, 2, 3, 4];
    const edges = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4]];
    const coords = { 0: [240, 32], 1: [110, 95], 2: [370, 95], 3: [150, 155], 4: [330, 155] };
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const bfsOrder = [0, 1, 2, 3, 4];
              setGraphVisited(bfsOrder);
              setLog('BFS visited ring-by-ring: [0] -> [1, 2] -> [3, 4] (minimum hops guaranteed!).');
            }}
            className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
          >
            Run BFS Wave
          </button>
          <button
            type="button"
            onClick={() => {
              const dfsOrder = [0, 1, 3, 4, 2];
              setGraphVisited(dfsOrder);
              setLog('DFS dived deep down one path: 0 -> 1 -> 3 -> 4 -> 2.');
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs"
          >
            Run DFS Branch
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
            Reset
          </button>
        </div>
        <svg viewBox="0 0 480 185" className="w-full h-44 bg-slate-950/60 rounded-xl border border-slate-800">
          {edges.map(([u, v]) => (
            <line
              key={`${u}-${v}`}
              x1={coords[u][0]}
              y1={coords[u][1]}
              x2={coords[v][0]}
              y2={coords[v][1]}
              stroke="#334155"
              strokeWidth="2.5"
            />
          ))}
          {nodes.map((n) => {
            const idx = graphVisited.indexOf(n);
            const active = idx !== -1;
            return (
              <g key={n}>
                <circle
                  cx={coords[n][0]}
                  cy={coords[n][1]}
                  r="18"
                  fill={active ? 'rgba(20,184,166,0.25)' : '#0F172A'}
                  stroke={active ? '#2DD4BF' : '#475569'}
                  strokeWidth="2"
                />
                <text x={coords[n][0]} y={coords[n][1] + 5} textAnchor="middle" fill="#FFF" fontSize="13" fontFamily="monospace">
                  {n}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  if (type === 'dsu') {
    const find = (x, p) => (p[x] === x ? x : find(p[x], p));
    const handleUnion = () => {
      const u = Math.max(0, Math.min(5, Number(inputVal) || 0));
      const v = Math.max(0, Math.min(5, Number(extraVal) || 1));
      const next = [...dsuParent];
      const pu = find(u, next);
      const pv = find(v, next);
      if (pu === pv) {
        setLog(`Cycle! Node ${u} and ${v} already share root ${pu}!`);
        return;
      }
      next[pv] = pu;
      setDsuParent(next);
      setLog(`Union(${u}, ${v}): merged root ${pv} under ${pu}.`);
    };
    return (
      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <input type="number" min="0" max="5" value={inputVal} onChange={(e) => setInputVal(e.target.value)} className="w-16 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-sm font-mono text-white" />
          <input type="number" min="0" max="5" value={extraVal} onChange={(e) => setExtraVal(e.target.value)} className="w-16 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-sm font-mono text-white" />
          <button type="button" onClick={handleUnion} className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs">
            Union(u, v)
          </button>
          <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
            Reset
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          {dsuParent.map((p, i) => (
            <div key={i} className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-center font-mono text-xs">
              <div className="text-white font-bold">Node {i}</div>
              <div className="text-teal-300">parent: {p}</div>
              <div className="text-amber-300">root: {find(i, dsuParent)}</div>
            </div>
          ))}
        </div>
        <p className="text-xs font-mono text-teal-300">{log}</p>
      </div>
    );
  }

  // Fallback / Hash / Array / Trie clean interactive slots
  return (
    <div className="rounded-xl bg-[#070A10] border border-slate-800 p-5 space-y-4">
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="w-28 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm font-mono text-white"
        />
        <button
          type="button"
          onClick={() => {
            if (type === 'hash') {
              setHashBuckets([...hashBuckets.filter((b) => b.k !== String(inputVal)), { k: String(inputVal), v: Math.floor(Math.random() * 90) + 10 }]);
              setLog(`Hashed key '${inputVal}' directly to O(1) bucket!`);
            } else {
              setItems([...items, numVal]);
              setLog(`Inserted '${numVal}'.`);
            }
          }}
          className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-semibold text-xs"
        >
          + Insert
        </button>
        <button type="button" onClick={resetAll} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
          Reset
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {type === 'hash'
          ? hashBuckets.map((b) => (
              <div key={b.k} className="px-3 py-2 rounded-lg bg-slate-900 border border-teal-500/40 font-mono text-xs">
                <span className="text-amber-300">{b.k}</span> : <span className="text-teal-300">{b.v}</span>
              </div>
            ))
          : items.map((x, idx) => (
              <div key={`${idx}-${x}`} className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs text-white">
                [{idx}] {String(x)}
              </div>
            ))}
      </div>
      <p className="text-xs font-mono text-teal-300">{log}</p>
    </div>
  );
}
