import { AtributosDeFormaDeContracción } from "./index.js"



export const indice_de_contracciones: {[lemma: string]: AtributosDeFormaDeContracción} = {
    al: {parte: "CTN", expandido: [{palabra: "a", atributos: {parte: "ADP"}}, {palabra: "el", atributos: {parte: "DET", género: "m", pluralidad: "s"}}]},
    del: {parte: "CTN", expandido: [{palabra: "de", atributos: {parte: "ADP"}}, {palabra: "el", atributos: {parte: "DET", género: "m", pluralidad: "s"}}]},
}
