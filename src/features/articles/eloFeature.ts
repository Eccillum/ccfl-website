// The Power Ratings announcement. Ratings are as of Week 14. It is saved as a draft for the commissioner to post.
import type { ArticleData } from './blocks';

type Block = { type: string; props: Record<string, unknown> };

const p = (...paras: string[]) => paras.map(t => `<p>${t}</p>`).join('');
const prose = (headline: string, ...paras: string[]): Block => ({ type: 'Prose', props: { headline, body: p(...paras), textColor: '', headlineColor: '', size: 'm', align: 'left' } });
const block = (type: string, props: Record<string, unknown>): Block => ({ type, props });

// Every team's rating going into each season and after each week, 2023 to Week 14 of 2026.
const HISTORY = [
  { manager: 'atlanta-colts', values: '1500,1482,1489,1478,1480,1477,1473,1445,1441,1445,1445,1464,1450,1458,1488,1516,1496,1478,1487,1517,1538,1509,1478,1507,1538,1561,1586,1580,1604,1623,1584,1594,1577,1594,1613,1634,1581,1580,1600,1618,1638,1628,1649,1665,1680,1673,1683,1671,1682,1680,1659,1678,1690,1682,1609,1613,1607,1596,1586,1559,1584,1606,1565,1555,1539,1509,1499,1494,1483' },
  { manager: 'gibbys-gridiron-gang', values: '1500,1510,1535,1514,1538,1552,1551,1569,1583,1586,1596,1561,1559,1540,1527,1539,1559,1545,1527,1542,1517,1510,1519,1493,1512,1511,1529,1510,1497,1523,1545,1519,1539,1568,1563,1570,1542,1506,1505,1504,1489,1483,1463,1494,1517,1498,1527,1536,1564,1583,1592,1608,1599,1583,1550,1520,1517,1536,1506,1526,1503,1487,1478,1458,1444,1476,1456,1477,1473' },
  { manager: 'tde', values: '1500,1526,1531,1542,1536,1502,1475,1487,1498,1470,1472,1505,1513,1489,1504,1511,1508,1501,1501,1515,1508,1518,1524,1522,1507,1484,1456,1482,1454,1455,1483,1504,1475,1470,1474,1490,1494,1519,1519,1548,1563,1585,1563,1535,1549,1576,1586,1583,1589,1552,1526,1499,1523,1532,1519,1513,1481,1474,1445,1441,1431,1412,1444,1463,1436,1454,1458,1492,1501' },
  { manager: '9-1-won', values: '1500,1505,1479,1498,1516,1542,1568,1537,1535,1518,1500,1506,1527,1546,1531,1530,1559,1564,1538,1517,1510,1532,1546,1570,1575,1586,1578,1589,1607,1616,1587,1595,1607,1581,1557,1540,1524,1500,1507,1489,1466,1488,1505,1508,1490,1493,1512,1536,1541,1561,1563,1579,1584,1597,1558,1579,1565,1588,1568,1593,1593,1603,1624,1644,1659,1631,1600,1587,1558' },
  { manager: 'pcp', values: '1500,1486,1501,1471,1497,1511,1512,1537,1515,1506,1476,1502,1489,1500,1529,1547,1547,1562,1537,1512,1530,1556,1577,1554,1516,1545,1555,1545,1541,1513,1498,1525,1538,1526,1510,1499,1499,1531,1550,1566,1578,1548,1568,1560,1580,1568,1576,1546,1529,1504,1535,1542,1540,1571,1542,1557,1524,1501,1528,1535,1543,1543,1538,1519,1497,1467,1478,1449,1423' },
  { manager: 'casting-couch', values: '1500,1478,1474,1453,1489,1512,1493,1522,1498,1527,1518,1503,1530,1532,1540,1524,1537,1561,1537,1529,1531,1551,1525,1544,1515,1521,1503,1474,1448,1474,1485,1514,1543,1566,1559,1561,1537,1546,1517,1506,1501,1528,1547,1536,1542,1568,1555,1577,1572,1595,1612,1608,1569,1542,1525,1500,1483,1453,1462,1464,1452,1444,1475,1463,1436,1422,1398,1385,1411' },
  { manager: 'yaboilucky', values: '1500,1474,1459,1468,1461,1495,1517,1493,1464,1442,1446,1447,1426,1416,1436,1437,1435,1450,1470,1484,1515,1532,1539,1534,1538,1522,1525,1550,1555,1557,1584,1561,1565,1547,1575,1587,1552,1538,1563,1558,1554,1548,1557,1553,1519,1503,1491,1460,1443,1442,1420,1401,1382,1364,1419,1430,1425,1406,1391,1372,1354,1336,1344,1326,1354,1396,1409,1391,1422' },
  { manager: 'rpo-run-power-only', values: '1500,1470,1467,1464,1441,1440,1417,1406,1389,1389,1372,1353,1337,1321,1310,1296,1281,1268,1361,1343,1331,1331,1332,1324,1349,1350,1341,1381,1388,1407,1393,1376,1378,1382,1390,1366,1420,1413,1403,1422,1440,1467,1441,1465,1470,1477,1455,1435,1415,1416,1424,1420,1426,1447,1468,1460,1457,1448,1481,1457,1484,1507,1481,1505,1509,1531,1557,1568,1586' },
  { manager: 'fragile-italian-for-49ers', values: '1500,1530,1530,1549,1513,1498,1524,1525,1522,1539,1561,1533,1521,1546,1517,1493,1479,1503,1502,1500,1499,1490,1482,1479,1480,1479,1508,1522,1496,1482,1487,1485,1485,1501,1503,1512,1507,1526,1515,1490,1461,1437,1428,1458,1441,1442,1431,1434,1413,1424,1435,1429,1419,1402,1441,1427,1461,1492,1516,1539,1525,1538,1514,1499,1517,1511,1532,1515,1488' },
  { manager: 'arkansaws', values: '1500,1514,1482,1458,1460,1447,1445,1463,1493,1520,1510,1504,1496,1475,1480,1480,1499,1485,1491,1467,1440,1445,1447,1423,1409,1384,1369,1359,1394,1387,1400,1378,1368,1349,1334,1338,1403,1422,1408,1387,1373,1368,1370,1363,1378,1405,1410,1413,1444,1451,1440,1457,1440,1455,1473,1498,1516,1533,1538,1514,1489,1484,1500,1489,1484,1504,1520,1546,1558' },
  { manager: 'sulsdaddy', values: '1500,1518,1547,1568,1556,1525,1525,1526,1554,1567,1592,1600,1619,1639,1616,1580,1568,1570,1542,1561,1542,1509,1481,1501,1523,1511,1514,1503,1507,1474,1450,1460,1448,1464,1489,1464,1479,1478,1497,1515,1540,1509,1515,1485,1473,1453,1427,1461,1467,1466,1465,1439,1466,1462,1477,1507,1537,1543,1558,1552,1574,1546,1544,1559,1576,1574,1593,1576,1561' },
  { manager: 'cjsnavy13', values: '1500,1507,1507,1537,1511,1500,1500,1491,1507,1490,1511,1521,1533,1538,1521,1548,1531,1512,1507,1513,1539,1518,1547,1549,1540,1547,1537,1505,1509,1489,1504,1489,1477,1453,1434,1436,1462,1440,1415,1397,1397,1411,1394,1379,1361,1343,1346,1347,1341,1326,1331,1341,1363,1363,1418,1395,1427,1430,1419,1446,1467,1493,1495,1521,1549,1527,1500,1520,1536' },
];

const TABLE = [
  { manager: 'rpo-run-power-only', record: '9-4', allPlay: '82-61', rating: '1586', change: '18' },
  { manager: 'sulsdaddy', record: '11-2', allPlay: '93-50', rating: '1561', change: '-15' },
  { manager: '9-1-won', record: '8-5', allPlay: '101-42', rating: '1558', change: '-29' },
  { manager: 'arkansaws', record: '8-5', allPlay: '85-58', rating: '1558', change: '11' },
  { manager: 'cjsnavy13', record: '8-5', allPlay: '82-61', rating: '1536', change: '16' },
  { manager: 'tde', record: '4-9', allPlay: '62-81', rating: '1501', change: '9' },
  { manager: 'fragile-italian-for-49ers', record: '7-6', allPlay: '88-55', rating: '1488', change: '-27' },
  { manager: 'atlanta-colts', record: '5-8', allPlay: '70-73', rating: '1483', change: '-11' },
  { manager: 'gibbys-gridiron-gang', record: '4-9', allPlay: '62-81', rating: '1473', change: '-5' },
  { manager: 'pcp', record: '7-6', allPlay: '53-90', rating: '1423', change: '-26' },
  { manager: 'yaboilucky', record: '4-9', allPlay: '41-102', rating: '1422', change: '31' },
  { manager: 'casting-couch', record: '3-10', allPlay: '39-104', rating: '1411', change: '26' },
];

const blocks: Block[] = [
  block('FeatureHero', { kicker: 'New on ccfl.football', title: 'Power Ratings', sub: 'Your record has been telling stories. We brought receipts.', buttonText: 'See the standings', buttonTo: '/standings' }),

  prose('',
    'Meet the newest column on the Standings page: <strong>one number for every team</strong>, built from every game since 2023. It knows who has been rolling, and it knows who has been living off a friendly schedule.'),

  block('TableSnapshot', { address: 'ccfl.football/standings', caption: 'Week 14 snapshot. SulsDaddy has the best record. RPO has the top rating.', items: TABLE }),

  block('RatingChart', { title: 'Four seasons, one graph', caption: 'Drag across the graph to go back in time, or tap a team to follow him. Dashed lines are new seasons, when everyone slides part of the way back to 1500.', seasons: '2023:0,2024:18,2025:36,2026:54', items: HISTORY }),

  block('SplitBar', { title: 'What moves your number', bigShare: 75, bigLabel: 'Who you outscored', bigNote: 'All 11 other teams, every week', smallLabel: 'Did you win', smallNote: 'Your actual matchup' }),

  block('ScoreTiles', { title: 'One week, four stories', items: [
    { value: '+30', label: 'Top score and a win', note: 'Take a bow.' },
    { value: '+11', label: '2nd-best score, but a loss', note: 'Robbed, but recognized.' },
    { value: '\u221211', label: '2nd-worst score, but a win', note: 'We saw that.' },
    { value: '\u221230', label: 'Worst score and a loss', note: 'Set your lineup.' },
  ] }),

  prose('The fine print',
    'Those four numbers are for a week where everyone is rated 1500. Beating teams rated above you is worth more. Playoff and Toilet Bowl weeks count, and before each season every rating slides 40% of the way back to 1500.',
    'Across 370 league games, the higher-rated team won about 59% of the time. The other 41% is why we still play.'),

  { type: 'ClosingCard', props: { text: 'Think your rating is wrong? Score more points.', sub: '\u2013 The Commish', bgColor: '', textColor: '', countdownPollId: '' } },
];

export const ELO_FEATURE_ARTICLE: ArticleData = {
  content: blocks.map((b, i) => ({ type: b.type, props: { ...b.props, id: `elo-${i}` } })),
  root: { props: {} },
} as ArticleData;

export const ELO_FEATURE_META = {
  title: 'New feature: Power Ratings',
  category: 'Commissioner' as const,
  date: '2026-12-17',
  summary: 'One number for every team, built from every game since 2023. How it works, and where all twelve stand after Week 14.',
  featured: false,
  draft: true,
};
