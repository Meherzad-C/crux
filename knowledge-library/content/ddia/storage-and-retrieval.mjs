import { drawDiagram } from '../../../assets/diagram.js';

const chapter = document.querySelector('.chapter');

// Diagram specifications adapted from the supplied Chapter 3 export.
drawDiagram(chapter.querySelector('#dg31'), {w:880,h:340,
  groups:[{x:140,y:112,w:720,h:214,label:'On disk',lx:844,ly:136,la:'end'}],
  nodes:[
    {id:'w',kind:'actor',x:50,y:60,label:'write',ls:'t'},
    {id:'mem',x:220,y:60,w:170,h:44,label:'Memtable (sorted)',hl:1},
    {id:'wal',kind:'store',x:230,y:230,w:160,h:40,label:'Write-ahead log'},
    {id:'s1',kind:'store',x:470,y:160,w:160,h:30,label:'SSTable (newest)'},
    {id:'s2',kind:'store',x:470,y:225,w:160,h:30,label:'SSTable'},
    {id:'s3',kind:'store',x:470,y:290,w:160,h:30,label:'SSTable (oldest)'},
    {id:'m',kind:'store',x:760,y:225,w:150,h:40,label:'Merged SSTable'}],
  edges:[
    {from:'w',to:'mem',fs:'r',ts:'l',label:'insert'},
    {from:'w',to:'wal',fs:'b',ts:'l',label:'append',seg:1},
    {from:'mem',to:'s1',fs:'r',ts:'t',label:'flush when full'},
    {from:'s1',to:'m',fs:'r',ts:'l',tO:-12,mid:640,r:1},
    {from:'s2',to:'m',fs:'r',ts:'l',r:1},
    {from:'s3',to:'m',fs:'r',ts:'l',tO:12,mid:640,r:1}],
  notes:[{x:760,y:285,text:'background compaction',r:1},{x:655,y:31,text:'reads check: memtable → newest → … → oldest'}]
});
drawDiagram(chapter.querySelector('#dg32'), {w:760,h:300,
  nodes:[
    {id:'root',x:380,y:46,h:40,label:'100 | 200 | 300 | 400 | 500'},
    {id:'l1',kind:'ext',x:110,y:150,w:130,h:36,label:'keys < 200'},
    {id:'c',x:380,y:150,h:40,label:'210 | 230 | 250 | 270 | 290'},
    {id:'r1',kind:'ext',x:650,y:150,w:130,h:36,label:'keys ≥ 300'},
    {id:'l2',kind:'ext',x:110,y:254,w:130,h:36,label:'200 … 250'},
    {id:'leaf',x:380,y:254,h:40,label:'251 | 252 | 254 | 257 …',hl:1},
    {id:'r2',kind:'ext',x:650,y:254,w:130,h:36,label:'270 … 300'}],
  edges:[
    {from:'root',to:'l1',fs:'l',ts:'t'},
    {from:'root',to:'c',fs:'b',ts:'t',r:1,label:'200 ≤ key < 300'},
    {from:'root',to:'r1',fs:'r',ts:'t'},
    {from:'c',to:'l2',fs:'b',fo:-65,ts:'t',mid:207},
    {from:'c',to:'leaf',fs:'b',ts:'t',r:1,label:'250 ≤ key < 270',dy:20},
    {from:'c',to:'r2',fs:'b',fo:65,ts:'t',mid:207}]
});
drawDiagram(chapter.querySelector('#dg33'), {w:820,h:330,
  nodes:[
    {id:'f',x:410,y:165,w:170,h:52,label:'fact_sales\n(one row per sale)',hl:1},
    {id:'d1',x:140,y:60,w:140,h:40,label:'dim_date'},
    {id:'d2',x:690,y:60,w:150,h:40,label:'dim_product'},
    {id:'d3',x:140,y:270,w:140,h:40,label:'dim_store'},
    {id:'d4',x:690,y:270,w:150,h:40,label:'dim_customer'},
    {id:'d5',x:690,y:165,w:150,h:40,label:'dim_promotion'}],
  edges:[
    {from:'f',to:'d1',fs:'t',fo:-60,ts:'r',label:'date_key'},
    {from:'f',to:'d2',fs:'t',fo:60,ts:'l',label:'product_sk'},
    {from:'f',to:'d3',fs:'b',fo:-60,ts:'r',label:'store_sk'},
    {from:'f',to:'d4',fs:'b',fo:60,ts:'l',label:'customer_sk'},
    {from:'f',to:'d5',fs:'r',ts:'l',label:'promotion_sk'}]
});

function mountLsm(root) {
  const keys = ['meow', 'purr', 'yawn', 'zoom', 'loaf', 'blep'];
  const counts = new Map(keys.map((key) => [key, 0]));
  const control = (id) => root.querySelector(`#${id}`);
  const memView = control('lsmMem');
  const diskView = control('lsmDisk');
  const log = control('lsmLog');
  const lookup = control('lsmK');
  lookup.replaceChildren(...keys.map((key) => new Option(key, key)));

  let seed = 7;
  let memtable = new Map();
  let tables = [];
  let match = null;

  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }

  function flush() {
    tables.unshift(memtable);
    memtable = new Map();
  }

  function write() {
    const key = keys[Math.floor(random() * keys.length)];
    const value = counts.get(key) + 1 + Math.floor(random() * 3);
    counts.set(key, value);
    memtable.set(key, value);
    const flushed = memtable.size === 4;
    if (flushed) flush();
    return { key, value, flushed };
  }

  function renderRun(element, entries, layer) {
    element.classList.toggle('probe', match?.layer === layer);
    const sorted = [...entries].sort(([left], [right]) => left.localeCompare(right));
    if (sorted.length === 0) element.append('Empty');
    for (const [key, value] of sorted) {
      const chip = document.createElement('span');
      chip.className = 'kv';
      chip.classList.toggle('hit', match?.layer === layer && match.key === key);
      const name = document.createElement('b');
      name.textContent = key;
      chip.append(name, ` ${value}`);
      element.append(chip);
    }
  }

  function render() {
    memView.replaceChildren();
    renderRun(memView, memtable, 'memtable');
    diskView.replaceChildren();
    if (tables.length === 0) diskView.append('No SSTables yet');
    tables.forEach((entries, index) => {
      const run = document.createElement('div');
      run.className = 'lsm-run';
      run.append(`#${tables.length - index}`);
      renderRun(run, entries, index);
      diskView.append(run);
    });
  }

  control('lsmW').addEventListener('click', () => {
    const { key, value, flushed } = write();
    match = null;
    log.textContent = flushed
      ? describeFlush('Memtable full, so it was')
      : `Wrote ${key} = ${value} (appended to the log, inserted into the memtable).`;
    render();
  });

  function describeFlush(prefix) {
    return `${prefix} flushed to disk as SSTable #${tables.length}, already sorted. A fresh, empty memtable takes over.`;
  }

  control('lsmF').addEventListener('click', () => {
    if (memtable.size === 0) {
      log.textContent = 'Memtable is empty; nothing to flush.';
      return;
    }
    flush();
    match = null;
    log.textContent = describeFlush('Memtable');
    render();
  });

  control('lsmC').addEventListener('click', () => {
    if (tables.length < 2) {
      log.textContent = 'Need at least two SSTables to merge.';
      return;
    }
    const tableCount = tables.length;
    const totalEntries = tables.reduce((total, table) => total + table.size, 0);
    // Insert oldest first so the newest occurrence overwrites any earlier value.
    const merged = new Map(tables.toReversed().flatMap((table) => [...table]));
    tables = [merged];
    match = null;
    log.textContent = `Merged ${tableCount} SSTables (${totalEntries} entries) into one with ${merged.size} entries. For keys that appeared more than once, only the newest value survived.`;
    render();
  });

  control('lsmR').addEventListener('click', () => {
    const key = lookup.value;
    if (memtable.has(key)) {
      match = { layer: 'memtable', key };
      log.textContent = `Read ${key}: found in the memtable → ${memtable.get(key)}. No disk access needed.`;
      render();
      return;
    }
    const index = tables.findIndex((table) => table.has(key));
    const visited = index === -1 ? tables : tables.slice(0, index + 1);
    const steps = ['memtable: miss', ...visited.map((table, position) => {
      const result = position === index ? `hit → ${table.get(key)}` : 'miss';
      return `SSTable #${tables.length - position}: ${result}`;
    })];
    match = index === -1 ? null : { layer: index, key };
    const absence = match ? '' : '. The key does not exist, and every layer had to be checked. (A Bloom filter would have skipped most of them.)';
    log.textContent = `Read ${key}: ${steps.join(' → ')}${absence}`;
    render();
  });

  for (let index = 0; index < 9; index += 1) write();
  render();
  log.textContent = 'Three updates are waiting in the memtable. Write a few more to trigger a flush, or read a key.';
}

function mountColumns(root) {
  const columns = ['date', 'product', 'store', 'promo', 'customer', 'quantity', 'price', 'discount'];
  const selected = new Set(['date', 'product', 'quantity']);
  const rows = Array.from({ length: 8 }, (_, index) => index + 1);
  const rowOrder = rows.flatMap((row) => columns.map((column) => ({ row, column })));
  const columnOrder = columns.flatMap((column) => rows.map((row) => ({ row, column })));
  const rowButton = root.querySelector('#colRow');
  const columnButton = root.querySelector('#colCol');
  const grid = root.querySelector('#colGrid');
  const status = root.querySelector('#colStat');

  function render(byRow) {
    const cells = (byRow ? rowOrder : columnOrder).map(({ row, column }) => {
      const cell = document.createElement('span');
      const needed = selected.has(column);
      cell.className = 'cell';
      cell.classList.toggle('need', needed);
      cell.classList.toggle('read', byRow || needed);
      cell.title = `${column}, row ${row}`;
      cell.textContent = column.slice(0, 2);
      return cell;
    });

    grid.replaceChildren(...cells);
    const readCount = byRow ? cells.length : rows.length * selected.size;
    status.textContent = `cells read from disk: ${readCount} of ${cells.length} (${Math.round(readCount / cells.length * 100)}%)`;
    rowButton.setAttribute('aria-pressed', String(byRow));
    columnButton.setAttribute('aria-pressed', String(!byRow));
  }

  rowButton.addEventListener('click', () => render(true));
  columnButton.addEventListener('click', () => render(false));
  render(true);
}

mountLsm(chapter.querySelector('[data-lsm-simulation]'));
mountColumns(chapter.querySelector('[data-column-simulation]'));
