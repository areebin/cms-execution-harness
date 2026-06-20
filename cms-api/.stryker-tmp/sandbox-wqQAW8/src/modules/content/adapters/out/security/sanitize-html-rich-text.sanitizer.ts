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
const allowedTags = stryMutAct_9fa48("594") ? [] : (stryCov_9fa48("594"), [stryMutAct_9fa48("595") ? "" : (stryCov_9fa48("595"), 'p'), stryMutAct_9fa48("596") ? "" : (stryCov_9fa48("596"), 'br'), stryMutAct_9fa48("597") ? "" : (stryCov_9fa48("597"), 'h2'), stryMutAct_9fa48("598") ? "" : (stryCov_9fa48("598"), 'h3'), stryMutAct_9fa48("599") ? "" : (stryCov_9fa48("599"), 'h4'), stryMutAct_9fa48("600") ? "" : (stryCov_9fa48("600"), 'strong'), stryMutAct_9fa48("601") ? "" : (stryCov_9fa48("601"), 'em'), stryMutAct_9fa48("602") ? "" : (stryCov_9fa48("602"), 'ul'), stryMutAct_9fa48("603") ? "" : (stryCov_9fa48("603"), 'ol'), stryMutAct_9fa48("604") ? "" : (stryCov_9fa48("604"), 'li'), stryMutAct_9fa48("605") ? "" : (stryCov_9fa48("605"), 'a'), stryMutAct_9fa48("606") ? "" : (stryCov_9fa48("606"), 'blockquote'), stryMutAct_9fa48("607") ? "" : (stryCov_9fa48("607"), 'pre'), stryMutAct_9fa48("608") ? "" : (stryCov_9fa48("608"), 'code'), stryMutAct_9fa48("609") ? "" : (stryCov_9fa48("609"), 'img'), stryMutAct_9fa48("610") ? "" : (stryCov_9fa48("610"), 'hr')]);
export class SanitizeHtmlRichTextSanitizer implements RichTextSanitizer {
  sanitize(body: string): string {
    if (stryMutAct_9fa48("611")) {
      {}
    } else {
      stryCov_9fa48("611");
      return sanitizeHtml(body, stryMutAct_9fa48("612") ? {} : (stryCov_9fa48("612"), {
        allowedTags,
        allowedSchemes: stryMutAct_9fa48("613") ? [] : (stryCov_9fa48("613"), [stryMutAct_9fa48("614") ? "" : (stryCov_9fa48("614"), 'http'), stryMutAct_9fa48("615") ? "" : (stryCov_9fa48("615"), 'https'), stryMutAct_9fa48("616") ? "" : (stryCov_9fa48("616"), 'mailto')]),
        allowProtocolRelative: stryMutAct_9fa48("617") ? true : (stryCov_9fa48("617"), false),
        transformTags: stryMutAct_9fa48("618") ? {} : (stryCov_9fa48("618"), {
          a: stryMutAct_9fa48("619") ? () => undefined : (stryCov_9fa48("619"), (tagName, attributes) => stryMutAct_9fa48("620") ? {} : (stryCov_9fa48("620"), {
            tagName,
            attribs: (stryMutAct_9fa48("623") ? attributes.target !== '_blank' : stryMutAct_9fa48("622") ? false : stryMutAct_9fa48("621") ? true : (stryCov_9fa48("621", "622", "623"), attributes.target === (stryMutAct_9fa48("624") ? "" : (stryCov_9fa48("624"), '_blank')))) ? stryMutAct_9fa48("625") ? {} : (stryCov_9fa48("625"), {
              ...attributes,
              rel: stryMutAct_9fa48("626") ? "" : (stryCov_9fa48("626"), 'noopener noreferrer')
            }) : attributes
          }))
        }),
        allowedAttributes: stryMutAct_9fa48("627") ? {} : (stryCov_9fa48("627"), {
          a: stryMutAct_9fa48("628") ? [] : (stryCov_9fa48("628"), [stryMutAct_9fa48("629") ? "" : (stryCov_9fa48("629"), 'href'), stryMutAct_9fa48("630") ? "" : (stryCov_9fa48("630"), 'target'), stryMutAct_9fa48("631") ? "" : (stryCov_9fa48("631"), 'rel')]),
          img: stryMutAct_9fa48("632") ? [] : (stryCov_9fa48("632"), [stryMutAct_9fa48("633") ? "" : (stryCov_9fa48("633"), 'src'), stryMutAct_9fa48("634") ? "" : (stryCov_9fa48("634"), 'alt'), stryMutAct_9fa48("635") ? "" : (stryCov_9fa48("635"), 'title')])
        })
      }));
    }
  }
}