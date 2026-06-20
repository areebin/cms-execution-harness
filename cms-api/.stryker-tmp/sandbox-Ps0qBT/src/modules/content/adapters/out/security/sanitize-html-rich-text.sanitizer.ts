// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
import sanitizeHtml from 'sanitize-html';
import type { RichTextSanitizer } from '../../../application/ports/out/update-draft-dependencies.port.js';
const allowedTags = stryMutAct_9fa48("682") ? [] : (stryCov_9fa48("682"), [stryMutAct_9fa48("683") ? "" : (stryCov_9fa48("683"), 'p'), stryMutAct_9fa48("684") ? "" : (stryCov_9fa48("684"), 'br'), stryMutAct_9fa48("685") ? "" : (stryCov_9fa48("685"), 'h2'), stryMutAct_9fa48("686") ? "" : (stryCov_9fa48("686"), 'h3'), stryMutAct_9fa48("687") ? "" : (stryCov_9fa48("687"), 'h4'), stryMutAct_9fa48("688") ? "" : (stryCov_9fa48("688"), 'strong'), stryMutAct_9fa48("689") ? "" : (stryCov_9fa48("689"), 'em'), stryMutAct_9fa48("690") ? "" : (stryCov_9fa48("690"), 'ul'), stryMutAct_9fa48("691") ? "" : (stryCov_9fa48("691"), 'ol'), stryMutAct_9fa48("692") ? "" : (stryCov_9fa48("692"), 'li'), stryMutAct_9fa48("693") ? "" : (stryCov_9fa48("693"), 'a'), stryMutAct_9fa48("694") ? "" : (stryCov_9fa48("694"), 'blockquote'), stryMutAct_9fa48("695") ? "" : (stryCov_9fa48("695"), 'pre'), stryMutAct_9fa48("696") ? "" : (stryCov_9fa48("696"), 'code'), stryMutAct_9fa48("697") ? "" : (stryCov_9fa48("697"), 'img'), stryMutAct_9fa48("698") ? "" : (stryCov_9fa48("698"), 'hr')]);
export class SanitizeHtmlRichTextSanitizer implements RichTextSanitizer {
  sanitize(body: string): string {
    if (stryMutAct_9fa48("699")) {
      {}
    } else {
      stryCov_9fa48("699");
      return sanitizeHtml(body, stryMutAct_9fa48("700") ? {} : (stryCov_9fa48("700"), {
        allowedTags,
        allowedSchemes: stryMutAct_9fa48("701") ? [] : (stryCov_9fa48("701"), [stryMutAct_9fa48("702") ? "" : (stryCov_9fa48("702"), 'http'), stryMutAct_9fa48("703") ? "" : (stryCov_9fa48("703"), 'https'), stryMutAct_9fa48("704") ? "" : (stryCov_9fa48("704"), 'mailto')]),
        allowProtocolRelative: stryMutAct_9fa48("705") ? true : (stryCov_9fa48("705"), false),
        transformTags: stryMutAct_9fa48("706") ? {} : (stryCov_9fa48("706"), {
          a: stryMutAct_9fa48("707") ? () => undefined : (stryCov_9fa48("707"), (tagName, attributes) => stryMutAct_9fa48("708") ? {} : (stryCov_9fa48("708"), {
            tagName,
            attribs: (stryMutAct_9fa48("711") ? attributes.target !== '_blank' : stryMutAct_9fa48("710") ? false : stryMutAct_9fa48("709") ? true : (stryCov_9fa48("709", "710", "711"), attributes.target === (stryMutAct_9fa48("712") ? "" : (stryCov_9fa48("712"), '_blank')))) ? stryMutAct_9fa48("713") ? {} : (stryCov_9fa48("713"), {
              ...attributes,
              rel: stryMutAct_9fa48("714") ? "" : (stryCov_9fa48("714"), 'noopener noreferrer')
            }) : attributes
          }))
        }),
        allowedAttributes: stryMutAct_9fa48("715") ? {} : (stryCov_9fa48("715"), {
          a: stryMutAct_9fa48("716") ? [] : (stryCov_9fa48("716"), [stryMutAct_9fa48("717") ? "" : (stryCov_9fa48("717"), 'href'), stryMutAct_9fa48("718") ? "" : (stryCov_9fa48("718"), 'target'), stryMutAct_9fa48("719") ? "" : (stryCov_9fa48("719"), 'rel')]),
          img: stryMutAct_9fa48("720") ? [] : (stryCov_9fa48("720"), [stryMutAct_9fa48("721") ? "" : (stryCov_9fa48("721"), 'src'), stryMutAct_9fa48("722") ? "" : (stryCov_9fa48("722"), 'alt'), stryMutAct_9fa48("723") ? "" : (stryCov_9fa48("723"), 'title')])
        })
      }));
    }
  }
}