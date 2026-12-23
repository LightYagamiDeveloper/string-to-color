const toHex = require('colornames');
const _words = require('lodash.words');
const trimStart = require('lodash.trimstart');
const padEnd = require('lodash.padend');
const rgbHex = require('rgb-hex');
const hexRgb = require('hex-rgb');

const MIXED_WEIGHT = 0.75;
const TEXT_WEIGHT = 0.25;
const SEED = 16777215;
const FACTOR = 49979693;

/**
 * Generate a stable color from any value.
 * @param {any} object value to hash into a color
 * @returns {string} hex color, e.g. "#5b5a65"
 */
module.exports = function (object) {
  return '#' + generateColor(String(JSON.stringify(object)));
};

/**
 * @param {string} text
 * @returns {number[][]} RGB components of the color names found in the text
 */
function getColors(text) {
  const colors = [];
  _words(text).forEach(function (word) {
    const color = toHex(word);
    if (color) colors.push(hexRgb(trimStart(color, '#'), { format: 'array' }));
  });
  return colors;
}

/**
 * @param {number[][]} colors
 * @returns {number[]} average RGB color
 */
function mixColors(colors) {
  const mixed = [0, 0, 0];
  colors.forEach(function (value) {
    for (let i = 0; i < 3; i++) mixed[i] += value[i];
  });
  return [
    mixed[0] / colors.length,
    mixed[1] / colors.length,
    mixed[2] / colors.length,
  ];
}

/**
 * @param {string} text
 * @returns {string} hex color without leading "#"
 */
function generateColor(text) {
  let mixed;
  const colors = getColors(text);
  if (colors.length > 0) mixed = mixColors(colors);
  let b = 1;
  let d = 0;
  let f = 1;
  for (let i = 0; i < text.length; i++) {
    const code = text[i].charCodeAt(0);
    if (code > d) d = code;
    f = parseInt(SEED / d);
    b = (b + code * f * FACTOR) % SEED;
  }
  let hex = ((b * text.length) % SEED).toString(16);
  hex = padEnd(hex, 6, hex);
  const rgb = hexRgb(hex, { format: 'array' });
  if (mixed)
    return rgbHex(
      TEXT_WEIGHT * rgb[0] + MIXED_WEIGHT * mixed[0],
      TEXT_WEIGHT * rgb[1] + MIXED_WEIGHT * mixed[1],
      TEXT_WEIGHT * rgb[2] + MIXED_WEIGHT * mixed[2],
    );
  return hex;
}
