# 同學，這班啦！

[旋轉 Model T 看廣告](NUTC-Ad.html) · [開啟校園遊戲](NUTC-Bus.html) · [車身模型](NUTC-ModelT.glb)

照片裡的同學往右一指，剛好能把目光帶到他喊的那句「這班啦！」。藍黃網點和白邊借用了漫畫的表現手法。車尾用兩行大字，加上遊戲的三個站名。兩側改成一行，讓人能在公車經過時讀完。

## 看看廣告裝上車的效果

解壓縮後，用支援 WebGL 2 的瀏覽器開啟 NUTC-Ad.html。拖曳轉動模型，使用滾輪、雙指或加減按鈕縮放。選「車門側」後按「打開車門」，可以檢查門片與圖案間的距離。「查看平面稿」可切換三款設計。車內與車門側共用短版。

想在遊戲裡看廣告，開啟 NUTC-Bus.html，從校門走到對街站牌按 Q 候車。也可以按 J，選「搭市區公車」後選往中友百貨。按 Q 招手，門開後按住 W，靠近讀卡機按 Q。上車後按兩次 C 切到車外，拖曳環繞車身。按 H 可暫時收起介面。

| 版位 | 高解析 PNG | 版面安排 |
| --- | --- | --- |
| 車尾 | [3840 × 2160](NUTC-Ad-rear.png) | 路線顯示器下方，保留車牌與尾燈 |
| 車身左側 | [5280 × 800](NUTC-Ad-street.png) | 兩個輪拱之間，另列 6 路和臺中科大 |
| 車門側和車廂後方 | [3360 × 800](NUTC-Ad-curb.png) | 門片滑動範圍外，車內版設在回風口上方 |

本設計用於 NUTC DRIVE 遊戲，版位依遊戲車模調整。6 路配車、車牌及廣告均為模擬。若要實車輸出，仍須按實際車身尺寸、裁切線與印刷規格製版。

## 素材和製作方式

使用委託人提供的照片。內建 ImageGen 將前景人物去背，補全原先被畫面裁去的指尖。人物細節可能與照片略有差異。廣告沒有使用背景同學或教室，也沒有附上原始照片。標語、站點圖案、色塊及文字均以程式排版。

完整專案中的去背圖存放在 `tools/art/bus-portrait.png`。以 `node tools/bus-ad.mjs` 產生三張 PNG 和遊戲貼圖，執行 `npm run build` 建置離線預覽及遊戲。使用 `node tools/export.mjs --bus` 匯出包含貼圖的 GLB。可用 `node tools/check-ad.mjs` 檢查離線預覽。

### ImageGen 去背提示詞

```text
Use case: background-extraction, identity-preserve. Image 1 is the edit target. Produce a clean photographic cutout on a genuinely transparent background for the game's bus advertising texture. Remove only the surroundings of the foreground person in black pointing towards the right of the image. Keep the original photograph of the foreground subject exactly recognizable: same full hair and fringe, glasses, facial shape, expression, visible teeth, skin tone, natural skin texture, black T-shirt with small colorful cube design, watch, elbow and outstretched pointing arm. Preserve the precise pose and eye direction. Frame from the crown of the head to the waist, square image, no lower body required. Leave the complete silhouette of the pointing hand visible by naturally completing the tiny cropped end of the extended index finger on the right side. Remove the second person, classroom, tables, walls, curtains and devices. No other people or objects. Do not retouch, exaggerate, beautify or stylize the subject. No graphic border, drop shadow, typography, background or poster; the only opaque pixels are the foreground person's head, torso and arm.
```
