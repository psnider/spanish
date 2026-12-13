import { PartOfSpeech } from "../src_dict/index.js"
import { IrregularidadesOrtograficasDeSustantivos, Sustantivo, indice_de_sustantivos } from "./sustantivos.js"
import { AtributosDeFormaDeSustantivo, GéneroDeForma, IndiceDePalabrasAtribuidas } from "./index.js"
import { añadaSiEsNuevo, generaPlural, generaSíntetis, remueveUltimaAcento, vocales_acentados_al_final_regex } from "./genera-formas.js"
import { géneros_de_forma, setFrecuencia } from "./lib.js"
import assert from "assert"


function generaFormaFemeninaSingularDeSustantivo(lema: string, irregularidades?: {f?: string}) : string {
    if (irregularidades?.f) {
        return irregularidades.f
    } else {
        const len = lema.length
        if (lema.endsWith("ez")) {
            return lema + "a"
        } else if ("eo".includes(lema.slice(-1))) {
            const root = lema.slice(0, -1)
            return root + "a"
        } else if (lema.match(vocales_acentados_al_final_regex)) {
            const sin_acento = remueveUltimaAcento(lema) + "a"
            return sin_acento
        } else if ("nr".includes(lema.slice(-1))) {
            return lema + "a"
        } else {
            return lema
        }
    }
}


function generaSingularYPluralDeSustantivo(formas: IndiceDePalabrasAtribuidas, base: string, género_de_forma: GéneroDeForma, sustantivo: Sustantivo) : void {
    const {frecuencias, solo_plural, irregularidades} = sustantivo
    const parte = "NOU"
    if (!solo_plural) {
        const forma = irregularidades?.[<keyof IrregularidadesOrtograficasDeSustantivos> género_de_forma] || base
        const atributos: AtributosDeFormaDeSustantivo = {parte, género: género_de_forma, pluralidad: "s"}
        setFrecuencia(atributos, frecuencias)
        const síntesis = generaSíntetis({atributos})
        añadaSiEsNuevo(formas, forma, síntesis)
    }
    // TODO: es posible utilizar reglas de acentuación en lugar de irregularidades, vea "imágenes"
    const clave_plural = <keyof IrregularidadesOrtograficasDeSustantivos> (género_de_forma + "pl")
    let plural = (irregularidades?.[clave_plural]) || (solo_plural ? base : generaPlural(base))
    const atributos: AtributosDeFormaDeSustantivo = {parte, género: género_de_forma, pluralidad: "p"}
    setFrecuencia(atributos, frecuencias)
    const síntesis = generaSíntetis({atributos})
    añadaSiEsNuevo(formas, plural, síntesis)
}


function añadaFormasDeSustantivo(formas: IndiceDePalabrasAtribuidas, lema: string, sustantivo: Sustantivo) {
    const {género, irregularidades} = sustantivo
    switch (género) {
        case "m":
        case "f":
            // if (irregularidades) {
            //     console.log(`lema=${lema} tiene irregularidades inesperadas`)
            // }
            generaSingularYPluralDeSustantivo(formas, lema, género, sustantivo)
            break
        case "mf":
            const femenina = generaFormaFemeninaSingularDeSustantivo(lema, irregularidades)
            if (femenina !== lema) {
                generaSingularYPluralDeSustantivo(formas, lema, "m", sustantivo)
                generaSingularYPluralDeSustantivo(formas, femenina, "f", sustantivo)
            } else {
                generaSingularYPluralDeSustantivo(formas, lema, "mf", sustantivo)
            }
            // if (irregularidades?.n) {
            //     const atributos: AtributosDePalabra = {parte, género: "n", pluralidad: "s"}
            //     añadaSiEsNuevo(formas, irregularidades.n, atributos)
            // }
            break
        case "a":
        case "v":
            // if (irregularidades) {
            //     console.log(`lema=${lema} tiene irregularidades inesperadas`)
            // }
            generaSingularYPluralDeSustantivo(formas, lema, "m", sustantivo)
            generaSingularYPluralDeSustantivo(formas, lema, "f", sustantivo)
            break
    }
}


// la pared, la mano,
const terminaciones_femininas_regex = /((a|á|e|o)s?)|((d|l|ión|o|r|z)(es)?)$/


export function generaFormasDeSustantivo(lema: string) : IndiceDePalabrasAtribuidas {
    const sustantivo = indice_de_sustantivos[lema]
    let formas: IndiceDePalabrasAtribuidas = {}
    if (sustantivo) {
        añadaFormasDeSustantivo(formas, lema, {...sustantivo})
        const {forma_alterniva, abr, ...sustantivo_resto} = sustantivo
        if (forma_alterniva) {
            añadaFormasDeSustantivo(formas, forma_alterniva, {...sustantivo_resto})
        }
        if (abr) {
            añadaFormasDeSustantivo(formas, abr, {...sustantivo_resto})
        }
    }
    let necesita_f = (sustantivo.género !== "m")
    let necesita_m = (sustantivo.género !== "f")
    let tiene_f = false
    let tiene_m = false
    const género_de_sustantivo = sustantivo.género
    for (let forma in formas) {
        const ids = formas[forma]
        for (let id of ids) {
            const componentes = id.split(",")
            const género_de_forma = componentes[1]
            if (género_de_forma !== "f") {
                tiene_m = true
            }
            if (género_de_forma !== "m") {
                tiene_f = true
            }
        }
    }
    assert(!necesita_f || tiene_f, `${lema} necesita una forma feminina`)
    assert(!necesita_m || tiene_m, `${lema} necesita una forma masculina`)
    return formas
}
