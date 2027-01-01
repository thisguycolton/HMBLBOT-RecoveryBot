// Hair styles for ACID QUEST characters (look.js): pixel art over the traveler's head, one grid per
// direction (side frames face left), rows counted from the top of the head; negative rows sit in the
// sheet's headroom. k = outline ink, H = hair, S = its shade, L = its highlight.
// The order is saved in looks (QuestPartyMember::LOOK_PARTS counts them): add new styles at the end.
export const HAIR_STYLES = ["Bald", "Side part", "Long", "Buzz", "Fringe", "Spiky", "Shaggy", "Curly", "Afro", "Bob", "Wavy", "Ponytail", "Top bun", "Pigtails", "Mohawk", "Locs"];

export const HAIR_ART = {
  "Bald": {

  },
  "Side part": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHHHLLkk..."], [1, "...kHHHHHLLHHk.."], [2, "..kHHHHHHHHHHHk."], [3, "..kSHHHHHSSHHHk."], [4, "..kSHSk..kSSHSk."], [5, ".k.Sk......kSSk."], [6, "...........kS..."]],
    side: [[-1, ".....kkkkkk....."], [0, "...kkHLLHHHHk..."], [1, "..kHHHLLHHHHHk.."], [2, ".kHHHHHHHHHHHSk."], [3, ".kSSHHHHHHHHSSk."], [4, "..kSk...HHHHSSk."], [5, "..........kSSSk."], [6, "...........kSk.."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHLLHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..kSHHHHHHHHSk.."], [5, ".kSSHHHHHHHHSSk."], [6, ".kSSSSHHHHSSSSk."], [7, "..kkSSSSSSSSkk.."]],
  },
  "Long": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHHSSHHHHHk."], [4, ".kHHHSk..kSHHHk."], [5, ".kHHk......kHHk."], [6, ".kHSk......kSHk."], [7, ".kHSk......kSHk."], [8, ".kHSk......kSHk."], [9, ".kSSk......kSSk."], [10, ".kSk........kSk."], [11, "..k..........k.."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kSHHHHHHHHHHHk."], [4, "..kk....kHHHHHk."], [5, ".........kHHHSk."], [6, ".........kHHHSk."], [7, ".........kHHSSk."], [8, "..........kHSSk."], [9, "..........kHSSk."], [10, "..........kSSk.."], [11, "...........kk..."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kHHHHHHHHHHHHk."], [5, ".kHHHHHHHHHHHHk."], [6, ".kSHHHHHHHHHHSk."], [7, ".kSHHHHHHHHHHSk."], [8, ".kSHHHHHHHHHHSk."], [9, "..kSHHHHHHHHSk.."], [10, "..kSSSSSSSSSSk.."], [11, "...kkkkkkkkkk..."]],
  },
  "Buzz": {
    down: [[0, "....kkkkkkkk...."], [1, "...kSHHHHHHSk..."], [2, "..kSHHLLHHHHSk.."], [3, "..kSHHHHHHHHSk.."], [4, "..kS........Sk.."]],
    side: [[0, "....kkkkkkkk...."], [1, "...kHHHHHHHSk..."], [2, "..kHHLLHHHHHSk.."], [3, "..kSHHHHHHHHSk.."], [4, "..k.....SHHHSk.."], [5, "...........SSk.."]],
    up: [[0, "....kkkkkkkk...."], [1, "...kSHHHHHHSk..."], [2, "..kSHHLLHHHHSk.."], [3, "..kSHHHHHHHHSk.."], [4, "..kSHHHHHHHHSk.."], [5, ".kSSHHHHHHHHSSk."], [6, ".kSSSSHHHHSSSSk."], [7, "..kkSSSSSSSSkk.."]],
  },
  "Fringe": {
    down: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHHHHHHHk.."], [4, ".kHSSSSSSSSSSHk."], [5, ".kHk........kHk."], [6, ".kSk........kSk."], [7, "..k..........k.."]],
    side: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHHHHHHHk.."], [4, ".kSSSSkkHHHHSk.."], [5, "..kk.....kHHSk.."], [6, "..........kSSk.."], [7, "...........kk..."]],
    up: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHHHHHHHk.."], [4, ".kSHHHHHHHHHHSk."], [5, ".kSHHHHHHHHHHSk."], [6, ".kSSHHHHHHHHSSk."], [7, "..kkSSSSSSSSkk.."]],
  },
  "Spiky": {
    down: [[-3, "......k..k......"], [-2, "...k.kHkkHk.k..."], [-1, "...kHkHHHHkHk..."], [0, "..kHHHHLLHHHHk.."], [1, "..kHHHHLHHHHHk.."], [2, ".kHHHHHHHHHHHHk."], [3, "..kSHSHHSHHSHk.."], [4, "..kSk.kSk.kSSk.."], [5, "...k.......k...."]],
    side: [[-3, ".....k..k......."], [-2, "....kHkkHk.k...."], [-1, "...kHHHHHHkHk..."], [0, "..kHHLLHHHHHHkk."], [1, ".kHHHLHHHHHHHHk."], [2, "..kHHHHHHHHHSSk."], [3, ".kSHSHHHHHHHSSk."], [4, "..k.k...SHHSSk.."], [5, "..........kSSSk."], [6, "...........kk..."]],
    up: [[-3, "......k..k......"], [-2, "...k.kHkkHk.k..."], [-1, "...kHkHHHHkHk..."], [0, "..kHHHHHHHHHHk.."], [1, "..kHHHLLHHHHHk.."], [2, ".kHHHHLHHHHHHHk."], [3, "..kSHHHHHHHHSk.."], [4, "..kSHHHHHHHHSk.."], [5, ".kSSHHHHHHHHSSk."], [6, ".kSSSSHHHHSSSSk."], [7, "..kkSSSSSSSSkk.."]],
  },
  "Shaggy": {
    down: [[-2, "......k..k......"], [-1, "....kkHkkHkk...."], [0, "...kHHHLLHHHk..."], [1, "..kHHHLLHHHHHk.."], [2, ".kHHHHHHHHHHHHk."], [3, ".kSHSHHSHHSHSHk."], [4, "..kSkHSk.kSHkSk."], [5, ".kHk..k....kHk.."], [6, ".kSk........kSk."], [7, "..k..........k.."]],
    side: [[-2, ".....k..k......."], [-1, "...kkHkkHkk....."], [0, "..kHHHLLHHHk...."], [1, ".kHHHLLHHHHHk..."], [2, ".kHHHHHHHHHHHk.."], [3, "..kSHSHHHHHHSHk."], [4, "..kSk...kHSHSSk."], [5, ".........kSHSk.."], [6, "..........kSk..."], [7, "...........k...."]],
    up: [[-2, "......k..k......"], [-1, "....kkHkkHkk...."], [0, "...kHHHHHHHHk..."], [1, "..kHHHLLHHHHHk.."], [2, ".kHHHHLHHHHHHHk."], [3, ".kSHHHHHHHHHHSk."], [4, ".kSHHSHHHHSHHSk."], [5, ".kSHSHHSHHSHSHk."], [6, ".kSkSHSkSHSkSSk."], [7, "..k.kSk.kSk.kk.."], [8, "....k....k......"]],
  },
  "Curly": {
    down: [[-3, ".....kkkkkk....."], [-2, "...kkHHLHHHkk..."], [-1, "..kHHLHHHLHHHk.."], [0, ".kHLHHHSHHHLHHk."], [1, ".kHHSHHHHHSHHHk."], [2, "kHSHHHLHHHHHSHHk"], [3, "kHHSHSHHSHSHHSHk"], [4, "kSHSk.SkkS.kSHSk"], [5, "kSHk........kHSk"], [6, "kSSk........kSSk"], [7, ".kk..........kk."]],
    side: [[-3, ".....kkkkkk....."], [-2, "...kkHHLHHHkk..."], [-1, "..kHHLHHHLHHHk.."], [0, ".kHLHHHSHHHLHHk."], [1, ".kHHSHHHHHSHHHHk"], [2, ".kHSHHLHHHHHSHHk"], [3, ".kSHSkHHSHSHHSHk"], [4, "..kk....kHSHSHSk"], [5, "..........kSHSSk"], [6, "..........kSSSk."], [7, "...........kkk.."]],
    up: [[-3, ".....kkkkkk....."], [-2, "...kkHHLHHHkk..."], [-1, "..kHHLHHHLHHHk.."], [0, ".kHLHHHSHHHLHHk."], [1, ".kHHSHHHHHSHHHk."], [2, "kHSHHHLHHHHHSHHk"], [3, "kHHSHSHHSHSHHSHk"], [4, "kSHSHHSHHSHHSHSk"], [5, "kSHSSHHSSHHSSHSk"], [6, "kSSSHSSHHSSHSSSk"], [7, ".kkSSSSSSSSSSkk."], [8, "...kkkkkkkkkk..."]],
  },
  "Afro": {
    down: [[-4, "....kkkkkkkk...."], [-3, "..kkHHHLHHHHkk.."], [-2, ".kHHLHHHHHLHHHk."], [-1, "kHHHHHSHHHHHSHHk"], [0, "kHSHHHHHHSHHHHHk"], [1, "kHHHHSHHHHHHSHHk"], [2, "kHHSHHHHSHHHHHSk"], [3, "kSHHHSHHHHSHHHSk"], [4, "kSHSk......kSHSk"], [5, "kSSk........kSSk"], [6, ".kk..........kk."]],
    side: [[-4, "....kkkkkkkk...."], [-3, "..kkHHHLHHHHkk.."], [-2, ".kHHLHHHHHLHHHk."], [-1, "kHHHHHSHHHHHSHHk"], [0, "kHSHHHHHHSHHHHHk"], [1, "kHHHHSHHHHHHSHHk"], [2, ".kHSHHHHSHHHHHSk"], [3, ".kSkSHHHHHSHHHSk"], [4, "..k.....kSHSHSSk"], [5, "..........kSHSSk"], [6, "...........kkkk."]],
    up: [[-4, "....kkkkkkkk...."], [-3, "..kkHHHLHHHHkk.."], [-2, ".kHHLHHHHHLHHHk."], [-1, "kHHHHHSHHHHHSHHk"], [0, "kHSHHHHHHSHHHHHk"], [1, "kHHHHSHHHHHHSHHk"], [2, "kHHSHHHHSHHHHHSk"], [3, "kSHHHSHHHHSHHHSk"], [4, "kSHSHHSHHSHHSHSk"], [5, "kSSHSSHSSHSSHSSk"], [6, "kSSSSSSSSSSSSSSk"], [7, ".kkkkkkkkkkkkkk."]],
  },
  "Bob": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kSHHkkkkkkHHSk."], [5, ".kSHk......kHSk."], [6, ".kSHk......kHSk."], [7, ".kSSk......kSSk."], [8, "..kk........kk.."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, "..kk....kHHHHSk."], [5, ".........kHHSSk."], [6, ".........kHHSSk."], [7, ".........kSSSSk."], [8, "..........kkkk.."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kSHHHHHHHHHHSk."], [5, ".kSHHHHHHHHHHSk."], [6, ".kSHHHHHHHHHHSk."], [7, ".kSSSSSSSSSSSSk."], [8, "..kkkkkkkkkkkk.."]],
  },
  "Wavy": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHSHHSHHHHk."], [4, ".kHHSk....kSHHk."], [5, "kHHk........kHHk"], [6, "kSHHk......kHHSk"], [7, ".kSHk......kHSk."], [8, "kHHk........kHHk"], [9, "kSHHk......kHHSk"], [10, ".kSSk......kSSk."], [11, "..kk........kk.."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kSHHHHHHHHHHHk."], [4, "..kk....kHHHHHk."], [5, "........kHHHHSk."], [6, ".........kHHSHHk"], [7, "........kHHHSSk."], [8, ".........kHHSHHk"], [9, "........kHHHSSk."], [10, ".........kSSSk.."], [11, "..........kkk..."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kHHHHHHHHHHHHk."], [5, "kHHHHHSHHSHHHHHk"], [6, "kSHHHHHHHHHHHHSk"], [7, ".kSHHHSHHSHHHSk."], [8, "kHHHHHHHHHHHHHHk"], [9, "kSHHHSHHHHSHHHSk"], [10, ".kSSSSSSSSSSSSk."], [11, "..kkkkkkkkkkkk.."]],
  },
  "Ponytail": {
    down: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHHHHHHHk.."], [4, "..kSHk....kHSk.."], [5, "...k........k..."]],
    side: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHkk."], [3, "..kSHHHHHHHHkHHk"], [4, "..k.k...SHHSkHHk"], [5, "...........kSSHk"], [6, "............kSHk"], [7, "............kSk."], [8, ".............k.."]],
    up: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..kSHHHkkHHHSk.."], [5, ".kSSHHkHHkHHSSk."], [6, ".kSSSSkHHkSSSSk."], [7, "..kkSSkHSkSSkk.."], [8, "......kHSk......"], [9, "......kSSk......"], [10, ".......kk......."]],
  },
  "Top bun": {
    down: [[-4, "......kkkk......"], [-3, ".....kHLHHk....."], [-2, ".....kHHSHk....."], [-1, "....kkSSSSkk...."], [0, "...kHHHLLHHHk..."], [1, "...kHHHHLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..kSk......kSk.."]],
    side: [[-4, ".......kkkk....."], [-3, "......kHLHHk...."], [-2, "......kHHSHk...."], [-1, ".....kkSSSSkk..."], [0, "...kkHHLLHHHk..."], [1, "...kHHHHLHHHHk.."], [2, "..kHHHHHHHHHSk.."], [3, "..kSHHHHHHHHSk.."], [4, "..k.k...SHHSSk.."], [5, "...........kk..."]],
    up: [[-4, "......kkkk......"], [-3, ".....kHLHHk....."], [-2, ".....kHHSHk....."], [-1, "....kkSSSSkk...."], [0, "...kHHHHHHHHk..."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..kSHHHHHHHHSk.."], [5, ".kSSHHHHHHHHSSk."], [6, ".kSSSSHHHHSSSSk."], [7, "..kkSSSSSSSSkk.."]],
  },
  "Pigtails": {
    down: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHkHHHHHk.."], [4, "kkkSHk....kHSkkk"], [5, "kHHk........kHHk"], [6, "kHSk........kSHk"], [7, "kSSk........kSSk"], [8, ".kk..........kk."]],
    side: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..k.k...SHHkkk.."], [5, "..........kHHk.."], [6, "..........kHSk.."], [7, "..........kSSk.."], [8, "...........kk..."]],
    up: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kSHHHkHHHHSk.."], [4, "kkkSHHHkHHHHSkkk"], [5, "kHHkHHHkHHHHkHHk"], [6, "kHSkSHHkHHHSkSHk"], [7, "kSSkkSSkSSSkkSSk"], [8, ".kk..kkkkkk..kk."]],
  },
  "Mohawk": {
    down: [[-4, ".......kk......."], [-3, "......kHLk......"], [-2, "......kHLk......"], [-1, "......kHHk......"], [0, "....kkHHHHkk...."], [1, "...k.kHHHHk.k..."], [2, "..k...kSSk...k.."]],
    side: [[-4, "........kk......"], [-3, ".....kkkHLk....."], [-2, "....kHHHHHk....."], [-1, "...kHLHHHHHk...."], [0, "....kHHHHHHHk..."], [1, "...k.kkkkkSSk..."], [2, "..k.......kk.k.."]],
    up: [[-4, ".......kk......."], [-3, "......kHLk......"], [-2, "......kHLk......"], [-1, "......kHHk......"], [0, "....kkHHHHkk...."], [1, "...k.kHHHHk.k..."], [2, "..k...kHHk...k.."], [3, "..k...kHSk...k.."], [4, "..k...kSSk...k.."], [5, "......kSSk......"], [6, ".......kk......."]],
  },
  "Locs": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHSHHSk...."], [1, "...kHSHHSHHSk..."], [2, "..kHHSHHSHHSHk.."], [3, ".kSHHSHHSHHSHHk."], [4, ".kHSk......kSHk."], [5, ".kHSk......kHSk."], [6, ".kSHk......kSHk."], [7, ".kHSk......kHSk."], [8, ".kSHk......kSHk."], [9, "..kk........kk.."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHSHHSk...."], [1, "...kHSHHSHHSk..."], [2, "..kHHSHHSHHSHk.."], [3, ".kSHHSHHSHHSHHk."], [4, "..kk....kHSHSHk."], [5, ".........kSHSHk."], [6, ".........kHSHSk."], [7, ".........kSHSHk."], [8, ".........kHSHSk."], [9, "..........kkkk.."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHSHHSk...."], [1, "...kHSHHSHHSk..."], [2, "..kHHSHHSHHSHk.."], [3, ".kSHHSHHSHHSHHk."], [4, ".kHSHSHSHSHSHSk."], [5, ".kSHSHSHSHSHSHk."], [6, ".kHSHSHSHSHSHSk."], [7, ".kSHSHSHSHSHSHk."], [8, ".kHSHSHSHSHSHSk."], [9, "..kkkkkkkkkkkk.."]],
  },
};

export const ACCESSORY_ART = {
  Glasses: {
    down: [[5, ".....kk..kk....."], [6, "...kkgakkagkk..."], [7, "....kggkkggk...."], [8, ".....kk..kk....."]],
    side: [[4, "....kk.........."], [5, "...kgakkkkk....."], [6, "...kggk........."], [7, "....kk.........."]],
  },
  Shades: {
    down: [[5, ".....kk..kk....."], [6, "...kkWkkkWkkk..."], [7, "....kkkkkkkk...."], [8, ".....kk..kk....."]],
    side: [[4, "....kk.........."], [5, "...kWkkkkkk....."], [6, "...kkkk........."], [7, "....kk.........."]],
  },
};
