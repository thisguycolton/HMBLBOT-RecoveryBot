// Hats, drawn for ACID QUEST (ideas from hat sprite lists; our own pixels). Rows count from the top
// of the head and can go up into the headroom (negative). c/C = the hat color and its fold, l = its
// light; k ink, W white, s light grey, y gold, r red, p pink, e leaf green, b blue.
// One drawing serves every direction. Saved by index: add new hats at the end.
export const HAT_ART = {
  "Bucket hat": { down: [[-1, "....kkkkkkkk...."], [0, "...kclcccccck..."], [1, "...kcccccccck..."], [2, "..kCCCCCCCCCCk.."], [3, ".kcccccccccccck."], [4, ".kkkkkkkkkkkkkk."]] },
  "Beret": { down: [[-2, ".......kk......."], [-1, "....kkkcckkk...."], [0, "..kkcclcccccck.."], [1, ".kcccccccccccck."], [2, "..kCCCCCCCCCCk.."], [3, "...kkkkkkkkkk..."]] },
  "Top hat": { down: [[-6, "....kkkkkkkk...."], [-5, "....kclcccck...."], [-4, "....kclcccck...."], [-3, "....kclcccck...."], [-2, "....krrrrrrk...."], [-1, "....kCCCCCCk...."], [0, "..kkkkkkkkkkkk.."], [1, "..kcccccccccck.."], [2, "...kkkkkkkkkk..."]] },
  "Cowboy hat": { down: [[-3, ".....kk..kk....."], [-2, "....kcckkcck...."], [-1, "....kclcccck...."], [0, "....kCCCCCCk...."], [1, "kk.kkkkkkkkkk.kk"], [2, "kckcccccccccckck"], [3, ".kcccccccccccck."], [4, "..kkkkkkkkkkkk.."]] },
  "Wizard hat": { down: [[-8, "..........kk...."], [-7, ".........kck...."], [-6, "........kcck...."], [-5, ".......kclck...."], [-4, "......kclyck...."], [-3, ".....kclccck...."], [-2, ".....kcclcck...."], [-1, "....kcccyccck..."], [0, "...kyyyyyyyyk..."], [1, ".kkcccccccccckk."], [2, "kcccccccccccccck"], [3, ".kkkkkkkkkkkkkk."]] },
  "Crown": { down: [[-3, "...k...kk...k..."], [-2, "...kk.kyyk.kk..."], [-1, "...kykyyyykyk..."], [0, "...kyyryyryyk..."], [1, "...kkkkkkkkkk..."]] },
  "Tiara": { down: [[-1, ".......kk......."], [0, "......kssk......"], [1, "....kksWWskk...."], [2, "...kssspssssk..."]] },
  "Party hat": { down: [[-6, ".......WW......."], [-5, ".......kk......."], [-4, "......kcck......"], [-3, "......kyck......"], [-2, ".....kccyck....."], [-1, ".....kcyccck...."], [0, "....kyccccyk...."], [1, "....kkkkkkkk...."]] },
  "Chef hat": { down: [[-5, "....kkk.kkk....."], [-4, "...kWWWkWWWk...."], [-3, "..kWWWWWWWWWk..."], [-2, "..kWWWWWWsWWk..."], [-1, "...kWWWWWWWk...."], [0, "...kWWWWWWWWk..."], [1, "...kssssssssk..."], [2, "...kkkkkkkkkk..."]] },
  "Pirate hat": { down: [[-2, ".k............k."], [-1, ".kck........kck."], [0, ".kcckkkkkkkkcck."], [1, "..kccccWWcccck.."], [2, "..kcccccccccck.."], [3, "...kyyyyyyyyk..."]] },
  "Straw hat": { down: [[-1, ".....kkkkkk....."], [0, "....kcclccck...."], [1, "....krrrrrrk...."], [2, ".kkcccccccccckk."], [3, "kcccccccccccccck"], [4, ".kkkkkkkkkkkkkk."]] },
  "Hard hat": { down: [[-1, ".....kkkkkk....."], [0, "....kcclcccck..."], [1, "...kccclcccccck."], [2, "...kccccccccccck"], [3, "..kkCCCCCCCCCCCk"], [4, "...kkkkkkkkkkkk."]] },
  "Propeller cap": { down: [[-3, "...kyyyykrrrrk.."], [-2, ".......kk......."], [-1, "........k......."], [0, "....kkkkkkkk...."], [1, "...kcrcycbcck..."], [2, "..kcccccccccck.."], [3, "..kCCCCCCCCCCk.."]] },
  "Santa hat": { down: [[-3, "............kWk."], [-2, "........kkkkkWk."], [-1, ".....kkcccccck.."], [0, "....kclccccck..."], [1, "...kcccccccccck."], [2, "..kWWWWWWWWWWk.."], [3, "..kkkkkkkkkkkk.."]] },
  "Bow": { down: [[-1, "........kk..kk.."], [0, ".......kcckkcck."], [1, ".......kclkkcck."], [2, "........kk..kk.."]] },
  "Flower crown": { down: [[0, "...kpkykpkykpk.."], [1, "..kek.....kek..."]] },
  "Viking helmet": { down: [[-3, "W..............W"], [-2, "Wk............kW"], [-1, ".Wk..kkkkkk..kW."], [0, "..kWkclcccckWk.."], [1, "...kccccccccck.."], [2, "...kyyyyyyyyyk.."]] },
  "Earmuffs": { down: [[0, "....kkkkkkkk...."], [1, "...k........k..."], [4, ".kk..........kk."], [5, "kcck........kcck"], [6, "kclk........klck"], [7, ".kk..........kk."]] },
  "Bandana": { down: [[0, "....kkkkkkkk...."], [1, "...kcWcccWcck..."], [2, "..kcccccccccck.."], [3, "..kkkkkkkkkkkkk."], [4, "............kck."], [5, ".............k.."]] },
  "Halo": { down: [[-4, "....kyyyyyyk...."], [-3, "...ky......yk..."], [-2, "....kyyyyyyk...."]] },
  "Cat ears": { down: [[-2, "...kk......kk..."], [-1, "..kcpk....kpck.."], [0, "..kcck....kcck.."]] },
  "Horns": { down: [[-2, "...k........k..."], [-1, "..kck......kck.."], [0, "..kcck....kcck.."]] },
};
// each hat's own colors, used when no hat color is picked
export const HAT_DEFAULTS = {
  "Bucket hat": ["#e0b03a", "#a07a1c"],
  "Beret": ["#c0394a", "#85222f"],
  "Top hat": ["#2b2742", "#141228"],
  "Cowboy hat": ["#945848", "#5c3841"],
  "Wizard hat": ["#30346d", "#21244b"],
  "Party hat": ["#e07ab0", "#a84f80"],
  "Pirate hat": ["#2b2742", "#141228"],
  "Straw hat": ["#e8c878", "#b89448"],
  "Hard hat": ["#f3d040", "#c8a020"],
  "Propeller cap": ["#4a8be0", "#2d5ca0"],
  "Santa hat": ["#c0394a", "#85222f"],
  "Bow": ["#e07ab0", "#a84f80"],
  "Viking helmet": ["#8d92a6", "#5e6274"],
  "Earmuffs": ["#e07ab0", "#a84f80"],
  "Bandana": ["#c0394a", "#85222f"],
  "Cat ears": ["#2b2742", "#141228"],
  "Horns": ["#c0394a", "#85222f"],
};
