import { readFile } from "node:fs/promises";
import type { Plugin } from "esbuild";

/**
 * The named HTML entities to keep: all of HTML 4's, and the common ones HTML 5 added. The parser
 * brings all 2,125 of HTML 5, which would add 14 KB (gzipped) to everyone's bundle.
 */
const KEPT_ENTITIES = `
  AElig Aacute Acirc Agrave Alpha Aring Atilde Auml Beta Ccedil Chi Dagger Delta ETH Eacute
  Ecirc Egrave Epsilon Eta Euml Gamma Iacute Icirc Igrave Iota Iuml Kappa Lambda Mu Ntilde Nu
  OElig Oacute Ocirc Ograve Omega Omicron Oslash Otilde Ouml Phi Pi Prime Psi Rho Scaron Sigma
  THORN Tau Theta Uacute Ucirc Ugrave Upsilon Uuml Xi Yacute Yuml Zeta aacute acirc acute
  aelig agrave alefsym alpha amp and ang aring asymp atilde auml bdquo beta brvbar bull cap
  ccedil cedil cent chi circ clubs cong copy crarr cup curren dArr dagger darr deg delta diams
  divide eacute ecirc egrave empty emsp ensp epsilon equiv eta eth euml euro exist fnof forall
  frac12 frac14 frac34 frasl gamma ge gt hArr harr hearts hellip iacute icirc iexcl igrave
  image infin int iota iquest isin iuml kappa lArr lambda lang laquo larr lceil ldquo le
  lfloor lowast loz lrm lsaquo lsquo lt macr mdash micro middot minus mu nabla nbsp ndash ne
  ni not notin nsub ntilde nu oacute ocirc oelig ograve oline omega omicron oplus or ordf ordm
  oslash otilde otimes ouml para part permil perp phi pi piv plusmn pound prime prod prop psi
  quot rArr radic rang raquo rarr rceil rdquo real reg rfloor rho rlm rsaquo rsquo sbquo
  scaron sdot sect shy sigma sigmaf sim spades sub sube sum sup sup1 sup2 sup3 supe szlig tau
  there4 theta thetasym thinsp thorn tilde times trade uArr uacute uarr ucirc ugrave uml upsih
  upsilon uuml weierp xi yacute yen yuml zeta zwj zwnj

  apos check checkmark cross star starf phone female male num dollar excl commat lowbar lsqb
  lbrack rsqb rbrack lcub lbrace rcub rbrace lpar rpar ast colon comma period sol bsol semi
  quest percnt plus equals grave Hat vert verbar NewLine Tab hyphen dash
`;

const TABLE = /const entityReferences = (\[[\s\S]*?\n\]);/;

/** Cuts `@yozora/character`'s entity table down to `KEPT_ENTITIES` as it is bundled. */
export const trimHtmlEntities = (): Plugin => ({
  name: "trim-html-entities",
  setup(build) {
    let trimmed = false;
    build.onEnd(() => {
      if (!trimmed) throw new Error("Found no entity table to trim: has @yozora/character moved?");
    });
    build.onLoad(
      { filter: /@yozora[\\/]character[\\/]lib[\\/]\w+[\\/]index\.[cm]js$/ },
      async (args) => {
        const source = await readFile(args.path, "utf8");
        const table = TABLE.exec(source)?.[1];
        if (!table)
          throw new Error(`No entity table in ${args.path}: has @yozora/character changed?`);

        const entities = new Map(
          (new Function(`return ${table}`)() as { key: number[]; value: string }[]).map(
            (entity) => [String.fromCodePoint(...entity.key.slice(0, -1)), entity],
          ),
        );
        const kept = KEPT_ENTITIES.trim()
          .split(/\s+/)
          .map((name) => {
            const entity = entities.get(name);
            if (!entity) throw new Error(`No HTML entity is named ${name}`);
            return entity;
          });

        trimmed = true;
        return {
          contents: source.replace(
            TABLE,
            () => `const entityReferences = ${JSON.stringify(kept)};`,
          ),
        };
      },
    );
  },
});
