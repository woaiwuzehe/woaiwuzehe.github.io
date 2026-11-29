// Fixed-English subset of the product's existing i18n dictionary.
// No shared product language preference or private content is modified.
const labels:Record<string,string>={
  '短发小人':'Short-haired human','长发小人':'Long-haired human',
  '小机器人':'Little robot','小哥布林':'Little goblin','稻草人':'Scarecrow',
  '小星球':'Little planet','另一颗小星球':'Another little planet',
};
export const t=(text:string)=>labels[text]??text;
