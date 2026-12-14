// nameblock.ts - THE SAFETY LIST for the player's name (?names): swearing, slurs and racist or
// hateful words, written plainly so the filter (namefilter.ts) can match them. Lower case, letters
// only. This file is a block list: nothing here is shown to a player.

/** Matched anywhere inside the name once spaces, dots and the like are stripped. */
export const BLOCK_ANYWHERE: readonly string[] = [
  // swearing
  'fuck', 'phuck', 'fvck', 'fck', 'shit', 'bullshit', 'cunt', 'bitch', 'biatch', 'bastard',
  'bollock', 'wanker', 'whore', 'slut', 'penis', 'vagina', 'pussy', 'dildo', 'jizz', 'asshole',
  'arsehole', 'asswipe', 'asshat', 'assface', 'dickhead', 'dickface', 'cockhead', 'cocksucker',
  'motherfucker', 'pornstar', 'blowjob', 'handjob',
  // slurs and hate
  'nigger', 'nigga', 'niggah', 'faggot', 'retard', 'spastic', 'wetback', 'raghead', 'towelhead',
  'sandnigger', 'coonass', 'chinaman', 'hitler', 'siegheil', 'heilhitler', 'whitepower',
  'whitepride', 'rapist', 'paedophile', 'pedophile', 'molest', 'kkk', '1488',
];

/**
 * Words that are only blocked as a whole word (or the whole name): inside a longer word they are
 * innocent (class, Hancock, Essex, Dickens, Cassidy, cocoon, grape).
 */
export const BLOCK_WHOLE: readonly string[] = [
  'ass', 'arse', 'tit', 'tits', 'cum', 'cock', 'dick', 'dik', 'anal', 'anus', 'sex', 'porn', 'rape',
  'piss', 'pissed', 'pisser', 'prick', 'wank', 'twat', 'tosser', 'boner', 'douche', 'bugger',
  'fuk', 'fuq', 'sht', 'shyt', 'btch', 'kunt', 'cvnt', 'tard', 'spaz', 'mong', 'pedo', 'paedo',
  'fag', 'fags', 'dyke', 'homo', 'negro', 'nazi', 'heil', 'jap', 'wop', 'dago', 'yid', 'kike',
  'chink', 'gook', 'coon', 'paki', 'spic', 'beaner', 'honky', 'tranny', 'shemale',
];

/** Innocent words and names that hold a blocked word inside them: removed before matching. */
export const INNOCENT: readonly string[] = [
  'scunthorpe', 'shitake', 'shiitake', 'therapist', 'therapists', 'penistone', 'peniston',
  'slutsky', 'retardant', 'nigeria', 'nigerian', 'nigerien', 'hitlerian',
];
