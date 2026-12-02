// 为生成的 PPTX 注入放映动画，弥补「网页版有动效、PPTX 是纯静态」的差距：
//   1. 页面切换：每页之间淡入过渡（<p:transition>）
//   2. 元素入场：每页元素按绘制顺序级联淡入（<p:timing>，淡入 entrance，presetID 10）
//      首个元素点击触发，其余元素以 80ms 递进自动跟随，接近网页版的 cascaded reveal 效果。
// PptxGenJS 不写动画 XML，这里直接对 zip 内的 slide XML 做标准 OOXML 注入。
// 该结构是 PowerPoint 原生输出的子集，PowerPoint / WPS 均可识别，且元素仍完全可编辑。
import JSZip from 'jszip';

const FADE_DUR = 450; // 单个元素淡入时长 ms
const STAGGER = 80; // 相邻元素入场间隔 ms
const SLIDE_CX = 12192000; // 16:9 宽页 EMU 尺寸
const SLIDE_CY = 6858000;

// 单个元素的入场动画：set（先置 visibility，OOXML 动画的固定前置）+ 淡入
function effectPar(tnId, spid, delay, nodeType) {
  return (
    `<p:par><p:cTn id="${tnId}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${nodeType}">` +
    `<p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>` +
    `<p:set><p:cBhvr><p:cTn id="${tnId + 1}" dur="1" fill="hold">` +
    `<p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>` +
    `<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>` +
    `<p:to><p:strVal val="visible"/></p:to></p:set>` +
    `<p:animEffect transition="in" filter="fade"><p:cBhvr>` +
    `<p:cTn id="${tnId + 2}" dur="${FADE_DUR}" fill="hold"/>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect>` +
    `</p:childTnLst></p:cTn></p:par>`
  );
}

// 完整 <p:timing> 树：tmRoot → mainSeq（点击触发）→ 元素效果组
function buildTimingXml(spids) {
  let tnId = 5;
  const effects = spids
    .map((spid, i) => {
      const nodeType = i === 0 ? 'clickEffect' : 'withEffect';
      // 超过 10 个元素后不再继续拉长间隔，避免末尾元素迟迟不出现
      const delay = i === 0 ? 0 : Math.min(i, 10) * STAGGER;
      const xml = effectPar(tnId, spid, delay, nodeType);
      tnId += 3;
      return xml;
    })
    .join('');
  const blds = spids
    .map((spid) => `<p:bldP spid="${spid}" grpId="0"/>`)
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

// 解析一页中的形状 id（文档顺序 = 绘制顺序），并排除整页背景矩形
function parseShapeIds(xml) {
  const out = [];
  const re = /<p:(?:nvSpPr|nvCxnSpPr|nvPicPr)><p:cNvPr id="(\d+)"/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const spid = +m[1];
    // 在该形状标签后的一段内找 xfrm 尺寸，判断是否为整页背景
    const tail = xml.slice(m.index, m.index + 600);
    const ext = tail.match(/<a:ext cx="(\d+)" cy="(\d+)"/);
    const fullBleed = ext && +ext[1] > SLIDE_CX * 0.94 && +ext[2] > SLIDE_CY * 0.94;
    out.push({ spid, fullBleed });
  }
  // 仅当整页矩形是首个元素时视为背景，跳过（它铺在底下，淡入与否不可见）
  if (out.length && out[0].fullBleed) out.shift();
  return out.map((o) => o.spid);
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
    .sort((a, b) => +a.match(/slide(\d+)/)[1] - +b.match(/slide(\d+)/)[1]);

  let animated = 0;
  for (const name of names) {
    let xml = await zip.file(name).async('string');
    if (xml.includes('<p:timing>')) continue; // 已有动画，不重复注入
    const spids = parseShapeIds(xml);
    const transition = `<p:transition spd="med"><p:fade/></p:transition>`;
    const timing = spids.length ? buildTimingXml(spids) : '';
    const insert = transition + timing;
    if (xml.includes('</p:clrMapOvr>')) {
      xml = xml.replace('</p:clrMapOvr>', `</p:clrMapOvr>${insert}`);
    } else {
      xml = xml.replace('</p:cSld>', `</p:cSld>${insert}`);
    }
    animated += spids.length;
    zip.file(name, xml);
  }

  const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  return { buf: out, slides: names.length, animated };
}
