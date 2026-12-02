// 为生成的 PPTX 注入放映动画，尽量还原网页版的「上浮淡入 + 错落延迟」体验：
//   1. 页面切换：横向推入（<p:transition><p:push/>），接近网页版的左右翻页
//   2. 普通元素：浮入入场 —— ppt_y 位移 + 透明度缓出（PowerPoint 原生「浮入」的标准 OOXML 写法）
//   3. 瘦高元素（图表柱等）：从底部生长的擦除动画（wipe(up)）
//   首个元素点击触发，其余元素以 80ms 递进自动跟随。
// PptxGenJS 不写动画 XML，这里直接对 zip 内的 slide XML 做 OOXML 注入。
// 全部为 PowerPoint 原生输出的标准子集，PowerPoint / WPS 均可识别，元素仍完全可编辑。
import JSZip from 'jszip';

const FLOAT_DUR = 550; // 浮入时长 ms
const WIPE_DUR = 500; // 擦除生长时长 ms
const FLOAT_OFFSET = 0.05; // 起始下移量（占页高比例，≈网页版的 24px）
const STAGGER = 80; // 相邻元素入场间隔 ms
const SLIDE_CX = 12192000; // 16:9 宽页 EMU 尺寸
const SLIDE_CY = 6858000;

// 元素分类与坐标提取：瘦高矩形视为图表柱，用「生长」；其余用「浮入」
function classifyShape(tail) {
  const ext = tail.match(/<a:ext cx="(\d+)" cy="(\d+)"/);
  const off = tail.match(/<a:off x="(-?\d+)" y="(-?\d+)"/);
  if (!ext) return { cx: 0, cy: 0, kind: 'float', yFrac: 0 };
  const cx = +ext[1], cy = +ext[2];
  const bar = cy > 2 * cx && cx < 1100000 && cy > 250000; // 瘦且高、柱子宽度量级
  const yFrac = off ? +off[2] / SLIDE_CY : 0; // ppt_y 为页高归一化坐标
  return { cx, cy, kind: bar ? 'wipe' : 'float', yFrac };
}

// 浮入：visibility 置位 + ppt_y 上移 + 透明度缓出淡入（PowerPoint「浮入」的标准结构）
// ppt_y 是页高归一化坐标，用绝对数值而非公式，兼容严格解析器（WPS / LibreOffice）
function floatEffectPar(tnId, spid, delay, nodeType, yFrac) {
  const startY = (yFrac + FLOAT_OFFSET).toFixed(5);
  const endY = yFrac.toFixed(5);
  return (
    `<p:par><p:cTn id="${tnId}" presetID="42" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${nodeType}">` +
    `<p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>` +
    `<p:set><p:cBhvr><p:cTn id="${tnId + 1}" dur="1" fill="hold">` +
    `<p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>` +
    `<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>` +
    `<p:to><p:strVal val="visible"/></p:to></p:set>` +
    `<p:anim calcmode="lin" valueType="num"><p:cBhvr override="childStyle">` +
    `<p:cTn id="${tnId + 2}" dur="${FLOAT_DUR}" fill="hold" decel="45000"/>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>` +
    `<p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr>` +
    `<p:tavLst>` +
    `<p:tav tm="0"><p:val><p:fltVal val="${startY}"/></p:val></p:tav>` +
    `<p:tav tm="100000"><p:val><p:fltVal val="${endY}"/></p:val></p:tav>` +
    `</p:tavLst></p:anim>` +
    `<p:anim calcmode="lin" valueType="num"><p:cBhvr>` +
    `<p:cTn id="${tnId + 3}" dur="${FLOAT_DUR}" fill="hold" decel="30000"/>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>` +
    `<p:attrNameLst><p:attrName>ppt_opacity</p:attrName></p:attrNameLst></p:cBhvr>` +
    `<p:tavLst>` +
    `<p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav>` +
    `<p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav>` +
    `</p:tavLst></p:anim>` +
    `</p:childTnLst></p:cTn></p:par>`
  );
}

// 擦除生长：visibility 置位 + 从底部向上擦除（图表柱的「生长」感）
function wipeEffectPar(tnId, spid, delay, nodeType) {
  return (
    `<p:par><p:cTn id="${tnId}" presetID="22" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${nodeType}">` +
    `<p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>` +
    `<p:set><p:cBhvr><p:cTn id="${tnId + 1}" dur="1" fill="hold">` +
    `<p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>` +
    `<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>` +
    `<p:to><p:strVal val="visible"/></p:to></p:set>` +
    `<p:animEffect transition="in" filter="wipe(up)"><p:cBhvr>` +
    `<p:cTn id="${tnId + 2}" dur="${WIPE_DUR}" fill="hold" decel="30000"/>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect>` +
    `</p:childTnLst></p:cTn></p:par>`
  );
}

// 完整 <p:timing> 树：tmRoot → mainSeq（点击触发）→ 元素效果组
function buildTimingXml(shapes) {
  let tnId = 5;
  const effects = shapes
    .map(({ spid, kind, yFrac }, i) => {
      const nodeType = i === 0 ? 'clickEffect' : 'withEffect';
      // 超过 10 个元素后不再继续拉长间隔，避免末尾元素迟迟不出现
      const delay = i === 0 ? 0 : Math.min(i, 10) * STAGGER;
      const step = kind === 'float' ? 4 : 3; // 每个效果占用的 tnId 数
      const xml =
        kind === 'float'
          ? floatEffectPar(tnId, spid, delay, nodeType, yFrac)
          : wipeEffectPar(tnId, spid, delay, nodeType);
      tnId += step;
      return xml;
    })
    .join('');
  const blds = shapes
    .map(({ spid }) => `<p:bldP spid="${spid}" grpId="0"/>`)
    .join('');

  return (
    `<p:timing><p:tnLst><p:par>` +
    `<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>` +
    `<p:seq concurrent="1" nextAc="seek">` +
    `<p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>` +
    `<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>` +
    `<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +
    effects +
    `</p:childTnLst></p:cTn></p:par>` +
    `</p:childTnLst></p:cTn></p:par>` +
    `</p:childTnLst></p:cTn>` +
    `<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>` +
    `<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>` +
    `</p:seq></p:childTnLst></p:cTn>` +
    `</p:par></p:tnLst><p:bldLst>${blds}</p:bldLst></p:timing>`
  );
}

// 解析一页中的形状（文档顺序 = 绘制顺序），并排除整页背景矩形
function parseShapes(xml) {
  const out = [];
  const re = /<p:(?:nvSpPr|nvCxnSpPr|nvPicPr)><p:cNvPr id="(\d+)"/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const spid = +m[1];
    const tail = xml.slice(m.index, m.index + 700);
    const info = classifyShape(tail);
    const fullBleed = info.cx > SLIDE_CX * 0.94 && info.cy > SLIDE_CY * 0.94;
    out.push({ spid, fullBleed, kind: info.kind, yFrac: info.yFrac });
  }
  // 仅当整页矩形是首个元素时视为背景，跳过（它铺在底下，动画与否不可见）
  if (out.length && out[0].fullBleed) out.shift();
  return out.map(({ spid, kind, yFrac }) => ({ spid, kind, yFrac }));
}

/**
 * 注入动画并返回新的 pptx buffer。
 * @param {Buffer} buf pptxgenjs write({ outputType: 'nodebuffer' }) 的结果
 * @returns {Promise<{buf: Buffer, slides: number, animated: number}>}
 */
export async function injectAnimations(buf) {
  const zip = await JSZip.loadAsync(buf);
  const names = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));

  let animated = 0;
  for (const name of names) {
    const xml = await zip.file(name).async('string');
    const shapes = parseShapes(xml);
    // 页面切换：横向推入（网页版的翻页方向感）
    const transition = `<p:transition spd="med"><p:push dir="l"/></p:transition>`;
    const timing = shapes.length ? buildTimingXml(shapes) : '';
    animated += shapes.length;

    const inject = transition + timing;
    let out;
    if (xml.includes('</p:clrMapOvr>')) {
      out = xml.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + inject);
    } else {
      out = xml.replace('</p:cSld>', '</p:cSld>' + inject);
    }
    zip.file(name, out);
  }

  const out = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });
  return { buf: out, slides: names.length, animated };
}
