// Hair styles for ACID QUEST characters (look.js): pixel art over the traveler's head, one grid per
// direction (side frames face left), rows counted from the top of the head; negative rows sit in the
// sheet's headroom. k = outline ink, f = glasses frame, H = hair, S = its shade, L = its highlight.
// The order is saved in looks (QuestPartyMember::LOOK_PARTS counts them): add new styles at the end.
export const HAIR_STYLES = ["Bald", "Side part", "Long", "Buzz", "Fringe", "Spiky", "Shaggy", "Curly", "Afro", "Bob", "Wavy", "Ponytail", "Top bun", "Pigtails", "Mohawk", "Locs", "Space buns", "Side braid", "Ringlets", "Swoop", "Hime", "Center part", "Headwrap", "Waves", "Long spiky", "Braids & bangs", "Long bangs", "Flow"];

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
  "Space buns": {
    down: [[-3, "..kkkk....kkkk.."], [-2, ".kHLHHk..kHLHHk."], [-1, ".kHHHSk..kHHHSk."], [0, "..kSSkkkkkkSSk.."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHHHHHHHk.."], [4, "..kSHk....kHSk.."], [5, "...k........k..."]],
    side: [[-3, ".........kkkk..."], [-2, "........kHLHHk.."], [-1, "........kHHHSk.."], [0, "....kkkkkSSSk..."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..k.k...SHHHSk.."], [5, "...........kk..."]],
    up: [[-3, "..kkkk....kkkk.."], [-2, ".kHLHHk..kHLHHk."], [-1, ".kHHHSk..kHHHSk."], [0, "..kSSkkkkkkSSk.."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kSHHHkHHHHSk.."], [4, "..kSHHHkHHHHSk.."], [5, ".kSSHHHkHHHHSSk."], [6, ".kSSSSHkHHSSSSk."], [7, "..kkSSSSSSSSkk.."]],
  },
  "Side braid": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, "..kSHHHHHHHHHHk."], [4, "..kSk.....kHHSk."], [5, "...k.......kHSk."], [6, "...........kSHk."], [7, "...........kHSk."], [8, "...........kSHk."], [9, "...........kHSk."], [10, "...........kSSk."], [11, "...........kHk.."], [12, "............k..."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..k.k...SHHHSk.."], [5, "..........kSHk.."], [6, "..........kHSk.."], [7, "..........kSHk.."], [8, "..........kHSk.."], [9, "..........kSSk.."], [10, "..........kHk..."], [11, "...........k...."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, "..kSHHHHHHHHSk.."], [4, "..kSHHHHHHHHSk.."], [5, ".kSSHHHHHHHHSSk."], [6, ".kSHSSHHHHSSSSk."], [7, ".kHSkSSSSSSSkk.."], [8, ".kSHk..........."], [9, ".kHSk..........."], [10, ".kSSk..........."], [11, "..kHk..........."], [12, "...k............"]],
  },
  "Ringlets": {
    down: [[-2, ".....kkkkkk....."], [-1, "...kkHLHHLHkk..."], [0, "..kHLHHSHHLHHk.."], [1, "..kHHSHHHHSHHk.."], [2, ".kHSHHHLHHHHSHk."], [3, ".kHHSHSHHSHSHHk."], [4, ".kSHSk....kSHSk."], [5, "kHSHk......kHSHk"], [6, "kSHSk......kSHSk"], [7, ".kHSHk....kHSHk."], [8, "kHSHk......kHSHk"], [9, "kSHSk......kSHSk"], [10, ".kSHk......kHSk."], [11, "..kk........kk.."]],
    side: [[-2, ".....kkkkkk....."], [-1, "...kkHLHHLHkk..."], [0, "..kHLHHSHHLHHk.."], [1, "..kHHSHHHHSHHHk."], [2, ".kHSHHHLHHHHSHk."], [3, ".kSHSkHHSHSHHSHk"], [4, "..kk....kHSHSHSk"], [5, ".........kSHSHk."], [6, "........kHSHSHSk"], [7, ".........kSHSHk."], [8, "........kHSHSHSk"], [9, ".........kSHSHk."], [10, "..........kSSk.."], [11, "...........kk..."]],
    up: [[-2, ".....kkkkkk....."], [-1, "...kkHLHHLHkk..."], [0, "..kHLHHSHHLHHk.."], [1, "..kHHSHHHHSHHk.."], [2, ".kHSHHHLHHHHSHk."], [3, ".kHHSHSHHSHSHHk."], [4, "kHSHSHHSHHSHSHSk"], [5, "kSHSHSHHSHSHSHSk"], [6, "kHSHSHSHSHSHSHSk"], [7, ".kSHSHSHSHSHSHk."], [8, "kHSHSHSHSHSHSHSk"], [9, "kSHSHSHSHSHSHSHk"], [10, ".kSSSSSSSSSSSSk."], [11, "..kkkkkkkkkkkk.."]],
  },
  "Swoop": {
    down: [[-1, "......kkkkkk...."], [0, "....kkHHHLLHk..."], [1, "...kHHHHHLLHHk.."], [2, "..kHHHHHHHHHHHk."], [3, "..kSHHHHHHHHHHHk"], [4, "..kSk.kSHHHHHHSk"], [5, "...k...kkSHHHSk."], [6, ".........kkSSk.."], [7, "...........kk..."]],
    side: [[-1, "......kkkkkk...."], [0, "....kkHHHLLHk..."], [1, "...kHHHHHLLHHk.."], [2, ".kHHHHHHHHHHHHk."], [3, "kSHHHHHHHHHHHSk."], [4, ".kkSHk..SHHHSSk."], [5, "...kk.....kSSk.."]],
    up: [[-1, "......kkkkkk...."], [0, "....kkHHHHHHk..."], [1, "...kHHHLLHHHHk.."], [2, "..kHHHLLHHHHHHk."], [3, "..kSHHHHHHHHHSk."], [4, "..kSHHHHHHHHHSk."], [5, ".kSSHHHHHHHHSSk."], [6, ".kSSSSHHHHSSSSk."], [7, "..kkSSSSSSSSkk.."]],
  },
  "Hime": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kHSSSSSSSSSSHk."], [5, ".kHHk......kHHk."], [6, ".kHHk......kHHk."], [7, ".kHHk......kHHk."], [8, ".kHSk......kSHk."], [9, ".kSSk......kSSk."], [10, "kHSk........kSHk"], [11, "kSSk........kSSk"], [12, ".kk..........kk."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kSSSk...kHHHHk."], [5, ".........kHHHSk."], [6, ".........kHHHSk."], [7, ".........kHHSSk."], [8, ".........kHHSSk."], [9, ".........kHSSSk."], [10, ".........kHSSk.."], [11, ".........kSSSk.."], [12, "..........kkk..."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kHHHHHHHHHHHHk."], [5, ".kHHHHHHHHHHHHk."], [6, ".kSHHHHHHHHHHSk."], [7, ".kSHHHHHHHHHHSk."], [8, ".kSHHHHHHHHHHSk."], [9, "..kSHHHHHHHHSk.."], [10, "kHSSHHHHHHHHSSHk"], [11, "kSSSSSSSSSSSSSSk"], [12, ".kkkkkkkkkkkkkk."]],
  },
  "Center part": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHkkHHk...."], [1, "...kHHLkkLHHk..."], [2, "..kHHHLkkLHHHk.."], [3, ".kHHHHkSSkHHHHk."], [4, ".kHHSk....kSHHk."], [5, ".kHHk......kHHk."], [6, ".kHSk......kSHk."], [7, ".kHSk......kSHk."], [8, ".kHSk......kSHk."], [9, ".kHSk......kSHk."], [10, ".kSSk......kSSk."], [11, "..kk........kk.."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kSHHHHHHHHHHHk."], [4, "..kk....kHHHHHk."], [5, ".........kHHHSk."], [6, ".........kHHHSk."], [7, ".........kHHSSk."], [8, "..........kHSSk."], [9, "..........kHSSk."], [10, "..........kSSk.."], [11, "...........kk..."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHkkHHk...."], [1, "...kHHLkkLHHk..."], [2, "..kHHLHkkHLHHk.."], [3, ".kHHHHHkkHHHHHk."], [4, ".kHHHHHHHHHHHHk."], [5, ".kHHHHHHHHHHHHk."], [6, ".kSHHHHHHHHHHSk."], [7, ".kSHHHHHHHHHHSk."], [8, ".kSHHHHHHHHHHSk."], [9, "..kSHHHHHHHHSk.."], [10, "..kSSSSSSSSSSk.."], [11, "...kkkkkkkkkk..."]],
  },
  "Headwrap": {
    down: [[-3, "....kkkkkkk....."], [-2, "...kHHLLHHHk...."], [-1, "..kHHLHHHSHHk..."], [0, "..kHHHHHSHHHHk.."], [1, "..kSHHHSHHHHSk.."], [2, "..kHSSSHHHSSHk.."], [3, "..kSHHHHSSHHSk.."], [4, "..kkkkkkkkkkkk.."]],
    side: [[-3, "....kkkkkkk....."], [-2, "...kHHLLHHHkk..."], [-1, "..kHHLHHHSHHHk.."], [0, "..kHHHHHSHHHSHk."], [1, "..kSHHHSHHHSHHk."], [2, "..kHSSSHHSSHHSk."], [3, "..kSHHHHSHHHSSk."], [4, "..kkkkkkkkkSSk.."], [5, "..........kkk..."]],
    up: [[-3, "....kkkkkkk....."], [-2, "...kHHLLHHHk...."], [-1, "..kHHLHHHSHHk..."], [0, "..kHHHHHSHHHHk.."], [1, "..kSHHHSHHHHSk.."], [2, "..kHSSSHHHSSHk.."], [3, "..kSHHHHSSHHSk.."], [4, "..kSHHSSHHHHSk.."], [5, "..kkSSHHSSSkk..."], [6, "....kkkkkkk....."]],
  },
  "Waves": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHLLHHHk...."], [1, "...kHHLLHHSHk..."], [2, "..kHHHHHHSHHHk.."], [3, ".kHHSHHHSHHHHHk."], [4, ".kHSk.kSk..kSHk."], [5, "kHSk........kHSk"], [6, ".kHSk......kSHk."], [7, "kHSk........kSHk"], [8, ".kSk........kSk."], [9, "..k..........k.."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHLLHHHk...."], [1, "...kHHLLHHSHk..."], [2, "..kHHHHHHSHHHk.."], [3, ".kSHHHHSHHHHHHk."], [4, "..kk....kHSHHSk."], [5, ".........kHSHHSk"], [6, "........kHSHHSk."], [7, ".........kHSHSSk"], [8, "..........kSSk.."], [9, "...........kk..."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kHSHHHSHHHSHHk."], [5, "kHSHHHSHHHSHHHSk"], [6, ".kSHHSHHHSHHHSk."], [7, "kSHSSHSSSHSSHSSk"], [8, ".kSk.kSk.kSk.kk."], [9, "..k...k...k....."]],
  },
  "Long spiky": {
    down: [[-3, "....k....k......"], [-2, "...kHk..kHk.k..."], [-1, "..kHHHkkHHHkHk.."], [0, ".kHHLHHHHLHHHk.."], [1, ".kHHLLHHHHHHHHk."], [2, "kHHHHHHHHHHHHHHk"], [3, ".kSHSHHSHHSHHSk."], [4, "kSHkSk.kSk.kSHSk"], [5, "kHSk........kSHk"], [6, ".kSHk......kHSk."], [7, "kHSk........kSHk"], [8, ".kk..........kk."]],
    side: [[-3, ".......k..k....."], [-2, "......kHkkHk...."], [-1, "...kkkHHHHHHk..."], [0, "..kHHLHHHHHHHkk."], [1, ".kHHLLHHHHHHHHHk"], [2, "kHHHHHHHHHHHHHk."], [3, ".kSHkSHHHHHSHHHk"], [4, "..kk.k..kSHSHSk."], [5, ".........kSHSHHk"], [6, "........kHSHSk.."], [7, ".........kSHHSk."], [8, "..........kSk..."], [9, "...........k...."]],
    up: [[-3, "....k....k......"], [-2, "...kHk..kHk.k..."], [-1, "..kHHHkkHHHkHk.."], [0, ".kHHHHHHHHHHHk.."], [1, ".kHHLLHHHHHHHHk."], [2, "kHHHLHHHHHHHHHHk"], [3, ".kSHHHHHHHHHHSk."], [4, "kSHHSHHHHSHHSHSk"], [5, "kHSHHSHHSHHSHSHk"], [6, ".kSHSHSHSHSHSHk."], [7, "kSHkSHkSHkSHkSHk"], [8, ".kk.kk.kk.kk.kk."]],
  },
  // a full fringe and two braids hanging down the sides, tied off at the ends
  "Braids & bangs": {
    down: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHHHHHHHk.."], [4, ".kHHHHHHHHHHHHk."], [5, "kkHSSSSSSSSSSHkk"], [6, "kHSk........kSHk"], [7, "kSHk........kHSk"], [8, "kHSk........kSHk"], [9, "kSHk........kHSk"], [10, "kHSk........kSHk"], [11, "kkkk........kkkk"], [12, ".kHk........kHk."], [13, "..k..........k.."]],
    side: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kHHHHHHHHHHk.."], [4, ".kSSSSkHHHHHSk.."], [5, "..kk...kSHHHkkk."], [6, "..........kHSk.."], [7, "..........kSHk.."], [8, "..........kHSk.."], [9, "..........kSHk.."], [10, "..........kHSk.."], [11, "..........kkkk.."], [12, "...........kHk.."], [13, "............k..."]],
    up: [[0, "....kkkkkkkk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHLHHHHHk.."], [3, "..kSHHHkHHHHSk.."], [4, "..kSHHHkHHHHSk.."], [5, "kkkSHHHkHHHHSkkk"], [6, "kHSkSHHkHHHSkSHk"], [7, "kSHkkSSkSSSkkHSk"], [8, "kHSk.kkkkkk.kSHk"], [9, "kSHk........kHSk"], [10, "kHSk........kSHk"], [11, "kkkk........kkkk"], [12, ".kHk........kHk."], [13, "..k..........k.."]],
  },
  // a full fringe over long straight hair
  "Long bangs": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kHHHHHHHHHHHHk."], [5, ".kHSSSSSSSSSSHk."], [6, ".kHHk......kHHk."], [7, ".kHHk......kHHk."], [8, ".kHSk......kSHk."], [9, ".kHSk......kSHk."], [10, ".kHSk......kSHk."], [11, ".kHSk......kSHk."], [12, ".kSSk......kSSk."], [13, "..kk........kk.."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kSSSSk.kHHHHHk."], [5, "..kkk....kHHHSk."], [6, ".........kHHHSk."], [7, ".........kHHHSk."], [8, ".........kHHSSk."], [9, ".........kHHSSk."], [10, ".........kHSSSk."], [11, ".........kHSSSk."], [12, ".........kSSSk.."], [13, "..........kkk..."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, ".kHHHHHHHHHHHHk."], [5, ".kHHHHHHHHHHHHk."], [6, ".kHHHHHHHHHHHHk."], [7, ".kSHHHHHHHHHHSk."], [8, ".kSHHHHHHHHHHSk."], [9, ".kSHHHHHHHHHHSk."], [10, ".kSHHHHHHHHHHSk."], [11, ".kSHHHHHHHHHHSk."], [12, "..kSSSSSSSSSSk.."], [13, "...kkkkkkkkkk..."]],
  },
  // shoulder-length and wavy, parted in the middle, full out the sides
  "Flow": {
    down: [[-1, ".....kkkkkk....."], [0, "....kHHkLHHk...."], [1, "...kHHLkHLHHk..."], [2, "..kHHHLkHHLHHk.."], [3, ".kHHHHkSSkHHHHk."], [4, "kHHHSk....kSHHHk"], [5, "kHHHk......kHHHk"], [6, "kSHHk......kHHSk"], [7, "kSHHk......kHHSk"], [8, ".kSHk......kHSk."], [9, "kHHSk......kSHHk"], [10, "kSSk........kSSk"], [11, ".kk..........kk."]],
    side: [[-1, ".....kkkkkk....."], [0, "....kHHLLHHk...."], [1, "...kHHHLLHHHk..."], [2, "..kHHHHHHHHHHk.."], [3, ".kSHHHHHHHHHHHk."], [4, "..kSk...kHHHHHHk"], [5, ".........kHHHHSk"], [6, ".........kHHHSSk"], [7, ".........kHHHSk."], [8, "..........kHHSk."], [9, ".........kHHSSSk"], [10, "..........kSSk.."], [11, "...........kk..."]],
    up: [[-1, ".....kkkkkk....."], [0, "....kHHHHHHk...."], [1, "...kHHLLHHHHk..."], [2, "..kHHLLHHHHHHk.."], [3, ".kHHHHHHHHHHHHk."], [4, "kHHHHHHHHHHHHHHk"], [5, "kHHHHHHHHHHHHHHk"], [6, "kSHHHHHHHHHHHHSk"], [7, "kSHHHHHHHHHHHHSk"], [8, ".kSHHHHHHHHHHSk."], [9, "kHSSHHHHHHHHSSHk"], [10, "kSSk.kSSSSk.kSSk"], [11, ".kk...kkkk...kk."]],
  },
};

// F = frame, G = lens (their colors come from the look's extra color and lenses; default per style
// in look.js GLASSES_DEFAULTS)
export const ACCESSORY_ART = {
  "Heart glasses": {
    down: [[5, "....F.F..F.F...."], [6, "..FFWFGFFWFGFF.."], [7, "...FGGGFFGGGF..."], [8, "....FGF..FGF...."], [9, ".....F....F....."]],
    side: [[4, "...F.F.........."], [5, "..FWFGFFFFF....."], [6, "..FGGGF........."], [7, "...FGF.........."], [8, "....F..........."]],
  },
  "Square glasses": {
    down: [[5, "....FFFFFFFF...."], [6, "...FFWGFFWGFF..."], [7, "....FG.FF.GF...."], [8, "....FG.FF.GF...."], [9, "....FFFFFFFF...."]],
    side: [[4, "....FFFF........"], [5, "....FWGFFFFF...."], [6, "....F.GF........"], [7, "....F.GF........"], [8, "....FFFF........"]],
  },
  "Cat-eye glasses": {
    down: [[5, "...F.FF..FF.F..."], [6, "...FFWGFFWGFF..."], [7, "....FG.FF.GF...."], [8, ".....FF..FF....."]],
    side: [[4, "...F.FF........."], [5, "....FWGFFFF....."], [6, "....F.GF........"], [7, ".....FF........."]],
  },
  "Browline glasses": {
    down: [[5, "....FFFFFFFF...."], [6, "...FFWGFFWGFF..."], [7, "....fG.ff.Gf...."], [8, ".....ff..ff....."]],
    side: [[4, "....FFF........."], [5, "....FWGFFFF....."], [6, "....f.Gf........"], [7, ".....ff........."]],
  },
  Monocle: {
    down: [[5, ".........FF....."], [6, "........FWGF...."], [7, "........F.GF...."], [8, ".........FF....."], [9, "...........F...."], [10, "...........F...."]],
    side: [[4, ".....FF........."], [5, "....FWGF........"], [6, "....F.GF........"], [7, ".....FF........."], [8, ".......F........"], [9, ".......F........"]],
  },
  // thin round frames, pale lenses with a glint; the eye's color shows through
  "Round glasses": {
    down: [[5, ".....FF..FF....."], [6, "...FFWGFFWGFF..."], [7, "....FG.FF.GF...."], [8, "....FG.FF.GF...."], [9, ".....FF..FF....."]],
    side: [[4, ".....FF........."], [5, "....FWGFFFF....."], [6, "....F.GF........"], [7, "....F.GF........"], [8, ".....FF........."]],
  },
  Shades: {
    down: [[5, ".....FF..FF....."], [6, "...FFWFFFWFFF..."], [7, "....FFFFFFFF...."], [8, ".....FF..FF....."]],
    side: [[4, "....FF.........."], [5, "...FWFFFFFF....."], [6, "...FFFF........."], [7, "....FF.........."]],
  },
};
