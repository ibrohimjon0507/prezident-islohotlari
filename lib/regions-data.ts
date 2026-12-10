/* Avtomatik yaratilgan: scripts/hududlar-siat.py. Qoʻlda tahrirlamang. */
/* Manba: Statistika agentligi, siat.stat.uz (CC BY 4.0). Maʼlumotlar to'plamlari: pop=246, grp=1299, grpIdx=658, grpPc=660, inv=1326, invIdx=406, ind=552, indIdx=569, exp=2360, house=4549 */
export type RegionStats = { pop: [number, number]; grp: [number, number]; grpIdx: number; grpPc: [number, number]; inv: [number, number]; invIdx: number; ind: [number, number]; indIdx: number; exp: [number, number]; house: [number, number] };
export const STATS_YEARS = { from: 2016, to: 2025 } as const;
export const STATS_UPDATED = "2026-12-04";
export const STATS_SETS = {"pop": 246, "grp": 1299, "grpIdx": 658, "grpPc": 660, "inv": 1326, "invIdx": 406, "ind": 552, "indIdx": 569, "exp": 2360, "house": 4549} as const;
export const REGION_STATS: Record<string, RegionStats> = {
  "karakalpakstan": {"pop":[1878.3,2149.1],"grp":[10524.5,65098.9],"grpIdx":52.2,"grpPc":[5562.6,30464.2],"inv":[3778.3,28826.7],"invIdx":86.2,"ind":[6424.2,37008.2],"indIdx":46.2,"exp":[428.3,446.4],"house":[593.6,984.7]},
  "andijan": {"pop":[2903.3,3529.9],"grp":[18376.6,121256.0],"grpIdx":76.9,"grpPc":[6271.7,34658.4],"inv":[2188.5,38062.9],"invIdx":241.8,"ind":[12314.2,119994.3],"indIdx":194.7,"exp":[266.1,1368.8],"house":[823.5,2060.6]},
  "bukhara": {"pop":[1794.5,2103.9],"grp":[16594.9,95870.9],"grpIdx":56.5,"grpPc":[9174.5,45904.2],"inv":[5922.9,46102.4],"invIdx":123.9,"ind":[8517.8,58073.0],"indIdx":42.1,"exp":[261.9,435.0],"house":[773.9,2075.4]},
  "jizzakh": {"pop":[1231.6,1523.1],"grp":[8719.4,64454.9],"grpIdx":65.9,"grpPc":[7009.7,42733.5],"inv":[1449.7,27312.9],"invIdx":452.2,"ind":[3540.0,41247.2],"indIdx":131.2,"exp":[121.2,279.3],"house":[663.4,645.5]},
  "qashqadaryo": {"pop":[3002.0,3689.9],"grp":[23743.4,115993.8],"grpIdx":51.6,"grpPc":[7828.9,31774.8],"inv":[7304.4,48398.9],"invIdx":70.7,"ind":[13529.0,58218.2],"indIdx":65.0,"exp":[239.0,518.7],"house":[1113.3,1633.1]},
  "navoiy": {"pop":[1003.6,1184.1],"grp":[12739.3,180702.7],"grpIdx":69.6,"grpPc":[12595.7,153711.0],"inv":[2963.2,44817.9],"invIdx":301.3,"ind":[12840.7,242996.1],"indIdx":60.9,"exp":[356.0,1404.2],"house":[603.3,1201.3]},
  "namangan": {"pop":[2557.8,3147.3],"grp":[15062.1,95357.2],"grpIdx":86.8,"grpPc":[5833.0,30582.8],"inv":[2824.5,67857.6],"invIdx":583.2,"ind":[7405.5,50263.7],"indIdx":157.8,"exp":[159.2,744.4],"house":[1156.4,2024.1]},
  "samarqand": {"pop":[3599.2,4401.8],"grp":[25429.8,148669.8],"grpIdx":58.5,"grpPc":[6997.7,34098.6],"inv":[3623.5,39185.5],"invIdx":169.0,"ind":[12494.4,71372.7],"indIdx":89.5,"exp":[259.2,1198.0],"house":[960.8,1252.1]},
  "surxondaryo": {"pop":[2380.3,2981.9],"grp":[13878.7,80250.5],"grpIdx":57.8,"grpPc":[5767.9,27212.8],"inv":[2142.4,25723.6],"invIdx":233.3,"ind":[4656.6,27329.5],"indIdx":68.0,"exp":[148.2,513.5],"house":[1154.0,1536.8]},
  "sirdaryo": {"pop":[797.0,953.9],"grp":[6802.1,41078.1],"grpIdx":61.1,"grpPc":[8468.7,43413.7],"inv":[1322.9,18169.1],"invIdx":349.5,"ind":[5064.5,30842.5],"indIdx":60.7,"exp":[114.0,286.4],"house":[189.6,1273.9]},
  "toshkent-shahri": {"pop":[2621.9,3222.3],"grp":[42307.8,442880.2],"grpIdx":138.9,"grpPc":[16051.8,138525.6],"inv":[9268.9,118056.2],"invIdx":298.1,"ind":[30685.8,234341.5],"indIdx":100.2,"exp":[2563.9,7238.6],"house":[610.6,3361.2]},
  "toshkent-viloyati": {"pop":[3145.8,3760.5],"grp":[26724.2,208583.9],"grpIdx":77.6,"grpPc":[8431.7,55983.7],"inv":[4238.7,82778.3],"invIdx":391.0,"ind":[21760.2,192416.9],"indIdx":90.8,"exp":[1103.1,2268.7],"house":[992.6,2791.7]},
  "fergana": {"pop":[3509.7,4236.3],"grp":[21206.6,129981.6],"grpIdx":62.1,"grpPc":[5991.1,30968.7],"inv":[2643.6,44182.0],"invIdx":304.8,"ind":[13174.4,66906.0],"indIdx":44.8,"exp":[395.2,1112.0],"house":[765.0,2129.5]},
  "xorazm": {"pop":[1803.0,2139.6],"grp":[11568.7,70367.8],"grpIdx":72.9,"grpPc":[6361.7,33178.3],"inv":[1560.5,26177.6],"invIdx":381.1,"ind":[5066.4,39465.7],"indIdx":141.9,"exp":[95.6,470.6],"house":[879.9,2406.7]},
  "uz": {"pop":[32228.0,39023.6],"grp":[290213.4,2126818.6],"grpIdx":69.5,"grpPc":[8927.4,54995.5],"inv":[51232.0,656550.6],"invIdx":242.9,"ind":[161036.3,1288685.2],"indIdx":70.9,"exp":[12094.6,34247.9],"house":[11280.0,25416.9]},
};
