export const scenes = {
  auto: ['Local time', '跟随时间'],
  cottage: ['Daylight', '白昼'],
  sunset: ['Sunset', '黄昏'],
  night: ['Moonlight', '月夜'],
  shore: ['Misty Lake', '雾之湖'],
}
export const dresses = {
  blue: { label: ['Bluebell', '风铃蓝'], color: '#697fc7' },
  rose: { label: ['Wild rose', '蔷薇粉'], color: '#cd788b', tint: [1.09, .53, .64] },
  mint: { label: ['Mint', '薄荷绿'], color: '#58af94', tint: [.36, .88, .73] },
}
export function localScene(hour) {
  if (hour < 6 || hour >= 19) return 'night'
  return hour >= 17 ? 'sunset' : 'cottage'
}

export const sessionLength = 25 * 60
export function secondsLeft(timer, now) {
  return timer.end ? Math.max(0, Math.ceil((timer.end - now) / 1000)) : timer.remaining
}


export const lines = {
  cottage: ['I saved you the window seat. Can you see the little ripples on the lake?', '窗边的位置给你留着呢。看见湖面上那一圈圈涟漪了吗？'],
  sunset: ['Just in time! The lake only turns this shade of peach for a few minutes.', '你来得正好！湖面变成蜜桃色的时间，只有短短几分钟呢。'],
  night: ['You’re here! I left the lamp on for you. Let’s watch the fireflies together.', '你来啦！我给你留了一盏灯。一起看窗外的萤火虫吧。'],
  shore: ['Mind the dew on the grass. Shall we walk along the shore?', '小心草叶上的露水。要一起去湖边走走吗？'],
  head: ['Mmm… just a little longer. You’re going to untie my ribbon!', '唔……再摸一下就好啦，蝴蝶结都要被你摸松了。'],
  face: ['Oh! You caught me staring again…', '呀，偷看你又被发现了……'],
  wing: ['Look! A little sunshine gets caught in my wings, even at night.', '看！翅膀里藏着一点阳光，到了晚上也会亮哦。'],
  smile: ['Hehe… it’s nice having you here.', '嘿嘿，有你在真好。'],
  surprise: ['Oh! A shooting star! Did you make a wish?', '哇！一颗流星！你刚刚许愿了吗？'],
  think: ['Hmm… where do the stars hide in the daytime?', '唔……白天的时候，星星都藏在哪里呢？'],
  book: ['I found our bookmark. Let’s pick up where we left off.', '找到上次的书签了，从这里接着读吧。'],
  music: ['I like this one. Watch my ribbon sway!', '这首好听，连蝴蝶结都跟着晃起来了。'],
  focus: ['I’ll keep time for us. One little thing at a time.', '我来帮你看时间。慢慢来，先做好手上的一件事。'],
  done: ['That’s twenty-five minutes! Stretch your arms and look out the window.', '二十五分钟到啦！伸个懒腰，往窗外看看吧。'],
  nap: ['Zzz… five more minutes…', '呼……再睡五分钟……'],
  wink: ['A secret between us. If I wink, it means I’m happy to see you.', '告诉你一个秘密，朝你眨眨眼，就是见到你很开心的意思。'],
  outfit: ['What do you think? I picked the colors from the flowers along the lake.', '好看吗？这几个颜色，都是从湖边的花朵里挑出来的。'],
  hello: ['You can pat my head, but be gentle with my wings. They tickle!', '可以摸摸我的头哦。不过碰翅膀要轻一点，那里怕痒。'],
  cloud: ['That cloud looks like a rabbit. Oh… there go its ears.', '那朵云好像一只兔子。啊……耳朵被风吹走了。'],
  secret: ['Fireflies leave tiny trails of light. I like to pretend they’re writing letters.', '萤火虫飞过会留下一小道光。我总觉得，那是它们在写信。'],
}
