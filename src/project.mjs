import {correctLayout} from './content.mjs';
const input=document.querySelector('#layout-input');
const output=document.querySelector('.demo-output');
input?.addEventListener('input',()=>{output.textContent=correctLayout(input.value);});
