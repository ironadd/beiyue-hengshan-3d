import * as T from 'three';
import { talus, courtyard } from './detail.js';
import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { hangingTemple, beiyue } from './temples.js';
import { tracks, walkwayHeight } from './paths.js';
import { canyon } from './cliff.js';
import { buildSteps } from './steps.js';

export function buildLandmarks({ scene, height, season = { value: 0 } }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [];
  hangingTemple(g, m, height, obstacles);
  beiyue(g, m, height, obstacles);
  canyon(scene, g, m, height, obstacles);
  talus(scene, m, height);
  courtyard(g, m);
  buildSteps(g, m, height, obstacles);
  const views = [];
  const station = (route, id, name, desc, eye, target, wide = false) =>
    views.push({ route, id, name, desc, eye, target, wide });
  const [a, b, c] = tracks;
  const stop = (t, name, start, end, indices) => ({
    name,
    start,
    end,
    walk: t.walk,
    stops: indices.map(([label, i]) => [label, t.point(i)]),
  });
  const trails = [
    stop(a, '金龙峡至悬空寺', '峡谷入口', '北楼', [
      ['峡谷入口', 0],
      ['壮观题石', 1],
      ['回折石阶', 5],
      ['寺院', 9],
      ['南楼', 12],
      ['长线桥', 16],
      ['北楼', 19],
    ]),
    stop(b, '果老岭至恒宗殿', '果老岭', '贞元殿', [
      ['果老岭', 0],
      ['山腰石径', 5],
      ['北岳庙前', 11],
      ['崇灵门', 13],
      ['一百零三级', 14],
      ['钟鼓楼', 15],
      ['贞元殿', 17],
    ]),
    stop(c, '会仙府至天峰岭', '朝殿前庭', '北岳恒顶', [
      ['朝殿前庭', 0],
      ['会仙府', 7],
      ['松林折道', 12],
      ['九天宫', 19],
      ['高山草甸', 24],
      ['顶峰石径', 29],
      ['天峰岭', 31],
    ]),
  ];
  station(
    0,
    'xuankong',
    '悬空寺全景',
    '向西望翠屏峰。寺院顺岩层向北升高，南北两楼临空相对，长线桥从岩壁前穿过。',
    [52.8, 40.8, 14.9],
    [4.3, 36.0, 5.4],
    true,
  );
  station(
    0,
    'gorge',
    '金龙峡',
    '从谷底看峭壁向外探出。崖下水面与远处的寺楼之间，是沿坡回转的登临石径。',
    [104, 5.1, 14],
    [4, 36, 4],
    true,
  );
  station(
    0,
    'zhuangguan',
    '壮观题石',
    '谷中题石刻着「壮观」二字。从这里抬头，能看见挑出岩壁的木梁。',
    [35.5, 7.63, 7.4],
    [23, 6.8, 4.6],
  );
  station(
    0,
    'court',
    '寺院与钟鼓楼',
    '朱墙下是层层垒砌的石台，院内两座小楼分列三佛殿两边。',
    [26.3, 37.1, 30.8],
    [3.1, 34, 19.6],
  );
  station(
    0,
    'south',
    '南楼',
    '纯阳宫、三官殿与雷音殿逐层收进，琉璃瓦檐下可以看清朱柱和出挑的斗拱。',
    [19.86, 41.6, 8.24],
    [3.74, 40.13, 4.56],
  );
  station(
    0,
    'beams',
    '半插飞梁',
    '横梁的一头嵌入岩层，另一头越过崖边。细长的支木落在高低不同的石台上。',
    [15.8, 30.02, 4.17],
    [5.7, 33.9, 1.9],
  );
  station(
    0,
    'bridge',
    '长线桥',
    '沿南北楼之间的木桥向前，一面是山壁与小阁，一面是开阔的山谷。',
    [7.5, 39.99, 0.2],
    [6.4, 42.22, -10.7],
  );
  station(
    0,
    'north',
    '北楼与三教殿',
    '从北侧看三层楼阁。最高一层是三教殿，佛、道、儒三教同处一殿。',
    [20.7, 46.64, -21.15],
    [4, 44.26, -13.71],
  );
  station(
    0,
    'cuiping',
    '翠屏峰',
    '从峡口转向翠屏峰，横向的沉积岩层在这里斜切陡壁，寺楼隐在岩檐下。',
    [133, 99, -59],
    [-3, 59, -3],
    true,
  );
  station(
    1,
    'temples',
    '北岳庙群',
    '在恒山南坡，崇灵门、朝殿石阶和贞元殿沿中轴线依次升高。',
    [1531, 597, -848],
    [1500, 562, -926],
    true,
  );
  station(
    1,
    'guolao',
    '果老岭',
    '从松林间循石阶而上，山道随陡坡转折。',
    [1462, 475.79, -786],
    [1444, 484.5, -804],
  );
  station(
    1,
    'gate',
    '崇灵门',
    '山门上悬「人天北柱」匾额。门内有青龙、白虎两殿，山阶从两殿之间向上。',
    [1500, 543.12, -881.3],
    [1500, 543.7, -893],
  );
  station(
    1,
    'stairs',
    '一百零三级',
    '登上北岳朝殿要走过一百零三级石阶。仰望阶顶，左右两座钟鼓楼已经在眼前。',
    [1500, 541.69, -900.41],
    [1500, 565.51, -927],
  );
  station(
    1,
    'towers',
    '钟鼓楼',
    '从上方回望，双楼夹着陡直的中轴石阶，山门落在下方平台。',
    [1497, 576, -907],
    [1500, 561.4, -926],
    true,
  );
  station(
    1,
    'hengzong',
    '恒宗殿',
    '恒宗殿又称贞元殿。主殿面阔五间，两旁是更衣楼与藏经楼。',
    [1500, 565.45, -929.48],
    [1500, 564.94, -946],
  );
  station(
    2,
    'huixian',
    '会仙府',
    '转入西侧的山路，会仙府坐落在天然岩窟前。',
    [1447.7, 609.5, -996],
    [1450, 604, -1016],
  );
  station(
    2,
    'jiutian',
    '九天宫',
    '木柱和青瓦在山坡上露出一角。越过九天宫，山脊上的草甸渐渐开阔。',
    [1419.5, 741.3, -1161.9],
    [1421, 735.3, -1175],
  );
  station(
    2,
    'meadow',
    '恒顶山脊',
    '回望山脊上的折返步道，身后是北岳南坡的沟壑。',
    [1583, 873, -1194],
    [1498, 796, -1259],
    true,
  );
  station(
    2,
    'tianfeng',
    '天峰岭',
    '北岳主峰天峰岭，景区公布海拔为 2,016.1 米。越过题石，可以远望浑源一侧的山川。',
    [1536, 818.2, -1313.7],
    [1536, 817.97, -1321.7],
  );
  station(
    2,
    'beiyue',
    '北岳群峰',
    '从东南方向回看天峰岭。山脊沿东西展开，向南切出深谷。',
    [2386, 1227, -336],
    [1553, 801, -1307],
    true,
  );
  const lights = [
    [10, 39, 6],
    [10, 43, -11],
    [10, 35, 21],
    [1500, 566, -936],
  ].map(([x, y, z]) => {
    const light = new T.PointLight(0xffa355, 0, 24);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  });
  let last;
  function update(t, camera, mode) {
    if (last === mode) return;
    last = mode;
    const night = mode === 'night';
    m.lamp.emissive.setHex(night ? 0xff4813 : 0x421102);
    m.lamp.emissiveIntensity = night ? 2.6 : 0.29;
    m.light.emissive.setHex(night ? 0xc56025 : 0);
    for (const l of lights) l.intensity = night ? 34 : 0;
  }
  return { views, trails, walk: a.walk, walkwayHeight, obstacles, update, shoes: g.shoes };
}
