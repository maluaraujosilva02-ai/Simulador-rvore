    // --- CLASSES DE ESTRUTURA DE DADOS ---
   class NodeBST {
        constructor(val) {
            this.val = val;
            this.esq = null;
            this.dir = null;
            this.estado = 'normal';
        }
    }

    class NodeAVL {
        constructor(val) {
            this.val = val;
            this.esq = null;
            this.dir = null;
            this.altura = 1;
            this.estado = 'normal';
        }
    }

    let valoresInseridos = [];
    let roteiroSugerido = [];
    let indiceSugerido = 0;
    
    let snapshots = [];
    let indiceSnapshotAtual = 0;
    let timerPlay = null;

    let totalRotSimples = 0;
    let totalRotDuplas = 0;

    function clonarBST(n) {
        if (!n) return null;
        let c = new NodeBST(n.val);
        c.estado = n.estado;
        c.esq = clonarBST(n.esq);
        c.dir = clonarBST(n.dir);
        return c;
    }

    function clonarAVL(n) {
        if (!n) return null;
        let c = new NodeAVL(n.val);
        c.altura = n.altura;
        c.estado = n.estado;
        c.esq = clonarAVL(n.esq);
        c.dir = clonarAVL(n.dir);
        return c;
    }

    function altura(n) { return n ? n.altura : 0; }
    function fatorBalanceamento(n) { return n ? altura(n.esq) - altura(n.dir) : 0; }

    // Motor AVL gerador de etapas pedagógicas detalhadas
    function simularInsercaoAVLComPassos(raizAtual, valorInserir) {
        let passos = [];
        let arvore = clonarAVL(raizAtual);

        if (!arvore) {
            let novo = new NodeAVL(valorInserir);
            novo.estado = 'inserido';
            passos.push({
                arvore: clonarAVL(novo),
                mensagem: `Árvore vazia. Inserido o nó raiz [${valorInserir}]. Altura = 1, Ramo Esq = 0, Ramo Dir = 0, FB = 0.`
            });
            return { novaRaiz: novo, passos };
        }

        passos.push({
            arvore: clonarAVL(arvore),
            mensagem: `Iniciando inserção do valor [${valorInserir}] percorrendo os ramos da árvore AVL...`
        });

        let rotSimplesNestePasso = 0;
        let rotDuplasNestePasso = 0;
        let infoRotacaoVisual = null;

        function inserirRecursivo(node, val) {
            if (!node) {
                let n = new NodeAVL(val);
                n.estado = 'inserido';
                return n;
            }
            if (val < node.val) {
                node.esq = inserirRecursivo(node.esq, val);
            } else if (val > node.val) {
                node.dir = inserirRecursivo(node.dir, val);
            } else {
                return node;
            }

            node.altura = 1 + Math.max(altura(node.esq), altura(node.dir));
            let he = altura(node.esq);
            let hd = altura(node.dir);
            let fb = he - hd;

            // Marcar temporariamente nós críticos para destaque visual
            if (Math.abs(fb) > 1) {
                node.estado = 'desbalanceado';
            }

            // Caso LL
            if (fb > 1 && val < node.esq.val) {
                rotSimplesNestePasso++;
                let pivôVal = node.val;
                let filhoVal = node.esq.val;
                
                passos.push({
                    arvore: clonarAVL(arvore),
                    mensagem: `⚠️ Desequilíbrio detectado no nó [${pivôVal}]: Altura Esquerda (${he}) - Altura Direita (${hd}) = FB (${fb}). Caso LL (Esquerda-Esquerda). Preparando Rotação Simples à Direita.`,
                    rotacao: { tipo: 'LL', de: pivôVal, para: filhoVal }
                });

                return rotacaoDireita(node);
            }

            // Caso RR
            if (fb < -1 && val > node.dir.val) {
                rotSimplesNestePasso++;
                let pivôVal = node.val;
                let filhoVal = node.dir.val;

                passos.push({
                    arvore: clonarAVL(arvore),
                    mensagem: `⚠️ Desequilíbrio detectado no nó [${pivôVal}]: Altura Esquerda (${he}) - Altura Direita (${hd}) = FB (${fb}). Caso RR (Direita-Direita). Preparando Rotação Simples à Esquerda.`,
                    rotacao: { tipo: 'RR', de: pivôVal, para: filhoVal }
                });

                return rotacaoEsquerda(node);
            }

            // Caso LR
            if (fb > 1 && val > node.esq.val) {
                rotDuplasNestePasso++;
                let pivôVal = node.val;

                passos.push({
                    arvore: clonarAVL(arvore),
                    mensagem: `⚠️ Desequilíbrio no nó [${pivôVal}] (FB = ${fb}) com filho em zigue-zague. Caso LR (Esquerda-Direita). Etapa 1: Rotação Esquerda no filho.`,
                    rotacao: { tipo: 'LR1', de: pivôVal }
                });
                node.esq = rotacaoEsquerda(node.esq);

                passos.push({
                    arvore: clonarAVL(arvore),
                    mensagem: `Caso LR - Etapa 2: Aplicando Rotação Direita no nó pivô [${pivôVal}].`,
                    rotacao: { tipo: 'LR2', de: pivôVal }
                });
                return rotacaoDireita(node);
            }

            // Caso RL
            if (fb < -1 && val < node.dir.val) {
                rotDuplasNestePasso++;
                let pivôVal = node.val;

                passos.push({
                    arvore: clonarAVL(arvore),
                    mensagem: `⚠️ Desequilíbrio no nó [${pivôVal}] (FB = ${fb}) com filho em zigue-zague. Caso RL (Direita-Esquerda). Etapa 1: Rotação Direita no filho.`,
                    rotacao: { tipo: 'RL1', de: pivôVal }
                });
                node.dir = rotacaoDireita(node.dir);

                passos.push({
                    arvore: clonarAVL(arvore),
                    mensagem: `Caso RL - Etapa 2: Aplicando Rotação Esquerda no nó pivô [${pivôVal}].`,
                    rotacao: { tipo: 'RL2', de: pivôVal }
                });
                return rotacaoEsquerda(node);
            }

            return node;
        }

        let novaRaiz = inserirRecursivo(arvore, valorInserir);

        function limparEstados(n) {
            if (!n) return;
            n.estado = 'normal';
            limparEstados(n.esq);
            limparEstados(n.dir);
        }
        limparEstados(novaRaiz);

        passos.push({
            arvore: clonarAVL(novaRaiz),
            mensagem: `✅ Árvore rebalanceada com sucesso! Alturas e Fatores de Balanceamento recalculados de baixo para cima.`,
            rotSimplesAdicionar: rotSimplesNestePasso,
            rotDuplasAdicionar: rotDuplasNestePasso
        });

        return { novaRaiz, passos };
    }

    function rotacaoDireita(y) {
        let x = y.esq;
        let T2 = x.dir;
        x.dir = y;
        y.esq = T2;
        y.altura = 1 + Math.max(altura(y.esq), altura(y.dir));
        x.altura = 1 + Math.max(altura(x.esq), altura(x.dir));
        y.estado = 'rotacionado';
        x.estado = 'rotacionado';
        return x;
    }

    function rotacaoEsquerda(x) {
        let y = x.dir;
        let T2 = y.esq;
        y.esq = x;
        x.dir = T2;
        x.altura = 1 + Math.max(altura(x.esq), altura(x.dir));
        y.altura = 1 + Math.max(altura(y.esq), altura(y.dir));
        x.estado = 'rotacionado';
        y.estado = 'rotacionado';
        return y;
    }

    function inserirBST(raiz, val) {
        if (!raiz) {
            let n = new NodeBST(val);
            n.estado = 'inserido';
            return n;
        }
        if (val < raiz.val) raiz.esq = inserirBST(raiz.esq, val);
        else if (val > raiz.val) raiz.dir = inserirBST(raiz.dir, val);
        return raiz;
    }

    function inserirValor() {
        let input = document.getElementById('inputValor');
        let val = parseInt(input.value);
        if (isNaN(val)) return;

        valoresInseridos.push(val);
        input.value = '';
        input.focus();

        arvoreBstGlobal = inserirBST(arvoreBstGlobal, val);

        let resultado = simularInsercaoAVLComPassos(arvoreAvlGlobal, val);
        arvoreAvlGlobal = resultado.novaRaiz;
        
        let ultimoPasso = resultado.passos[resultado.passos.length - 1];
        if (ultimoPasso.rotSimplesAdicionar) totalRotSimples += ultimoPasso.rotSimplesAdicionar;
        if (ultimoPasso.rotDuplasAdicionar) totalRotDuplas += ultimoPasso.rotDuplasAdicionar;

        snapshots = resultado.passos;
        indiceSnapshotAtual = snapshots.length - 1;

        atualizarInterface();
        verificarProgressoSugerido(val);
    }

    function reiniciarTudo() {
        arvoreBstGlobal = null;
        arvoreAvlGlobal = null;
        valoresInseridos = [];
        roteiroSugerido = [];
        indiceSugerido = 0;
        snapshots = [{ arvore: null, mensagem: 'Árvore reiniciada.' }];
        indiceSnapshotAtual = 0;
        totalRotSimples = 0;
        totalRotDuplas = 0;
        pararPlay();
        atualizarInterface();
    }

    function carregarPreset(sequencia, nomeCaso) {
        reiniciarTudo();
        roteiroSugerido = [...sequencia];
        document.getElementById('diagnosticBox').innerHTML = `🎯 <strong>Desafio Carregado (${nomeCaso}):</strong> Insira os números na ordem sugerida na trilha acima.`;
        atualizarTrilhaHistorico();
    }

    function verificarProgressoSugerido(valInserido) {
        if (roteiroSugerido.length > 0 && indiceSugerido < roteiroSugerido.length) {
            if (valInserido === roteiroSugerido[indiceSugerido]) {
                indiceSugerido++;
                if (indiceSugerido >= roteiroSugerido.length) {
                    document.getElementById('diagnosticBox').innerHTML = `🎉 <strong>Parabéns!</strong> Caso concluído. Compare o formato inclinado da BST com a AVL balanceada.`;
                }
            }
        }
        atualizarTrilhaHistorico();
    }

    function desenharArvoreSVG(raiz, svgId, isBst = false, snapshotAtual = null) {
        let svg = document.getElementById(svgId);
        svg.innerHTML = '';
        if (!raiz) return;

        let largura = 500;
        let alturaCanvas = 420;

        let nosPorNivel = [];
        function preencherNiveis(node, nivel) {
            if (!node) return;
            if (!nosPorNivel[nivel]) nosPorNivel[nivel] = [];
            nosPorNivel[nivel].push(node);
            preencherNiveis(node.esq, nivel + 1);
            preencherNiveis(node.dir, nivel + 1);
        }
        preencherNiveis(raiz, 0);

        let totalNiveis = nosPorNivel.length;
        let espacoY = alturaCanvas / (totalNiveis + 1.5);

        function calcularCoords(node, nivel, minX, maxX) {
            if (!node) return;
            node.x = (minX + maxX) / 2;
            node.y = (nivel + 1) * espacoY + 20;
            let meio = (minX + maxX) / 2;
            calcularCoords(node.esq, nivel + 1, minX, meio);
            calcularCoords(node.dir, nivel + 1, meio, maxX);
        }
        calcularCoords(raiz, 0, 0, largura);

        // Mapear nós por valor para desenhar setas de rotação se houver
        let mapaNos = {};
        function mapear(node) {
            if (!node) return;
            mapaNos[node.val] = node;
            mapear(node.esq);
            mapear(node.dir);
        }
        mapear(raiz);

        // Desenhar arestas
        function desenharArestas(node) {
            if (!node) return;
            if (node.esq) {
                let linha = document.createElementNS("http://www.w3.org/2000/svg", "line");
                linha.setAttribute("x1", node.x);
                linha.setAttribute("y1", node.y);
                linha.setAttribute("x2", node.esq.x);
                linha.setAttribute("y2", node.esq.y);
                linha.setAttribute("stroke", "#475569");
                linha.setAttribute("stroke-width", "2");
                svg.appendChild(linha);
                desenharArestas(node.esq);
            }
            if (node.dir) {
                let linha = document.createElementNS("http://www.w3.org/2000/svg", "line");
                linha.setAttribute("x1", node.x);
                linha.setAttribute("y1", node.y);
                linha.setAttribute("x2", node.dir.x);
                linha.setAttribute("y2", node.dir.y);
                linha.setAttribute("stroke", "#475569");
                linha.setAttribute("stroke-width", "2");
                svg.appendChild(linha);
                desenharArestas(node.dir);
            }
        }
        desenharArestas(raiz);

        // Desenhar Seta de Rotação se o snapshot tiver indicação
        if (!isBst && snapshotAtual && snapshotAtual.rotacao) {
            let rot = snapshotAtual.rotacao;
            let nPivo = mapaNos[rot.de];
            if (nPivo) {
                let arco = document.createElementNS("http://www.w3.org/2000/svg", "path");
                let destinoX = nPivo.x + (rot.tipo.includes('R') ? 50 : -50);
                let destinoY = nPivo.y - 20;
                arco.setAttribute("d", `M ${nPivo.x} ${nPivo.y} Q ${destinoX} ${destinoY} ${nPivo.x + (rot.tipo.includes('R') ? 30 : -30)} ${nPivo.y + 20}`);
                arco.setAttribute("stroke", "#f59e0b");
                arco.setAttribute("stroke-width", "3");
                arco.setAttribute("fill", "none");
                arco.setAttribute("stroke-dasharray", "5,5");
                svg.appendChild(arco);
            }
        }

        // Desenhar nós e rótulos detalhados
        function desenharNos(node) {
            if (!node) return;

            let g = document.createElementNS("http://www.w3.org/2000/svg", "g");

            let circulo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circulo.setAttribute("cx", node.x);
            circulo.setAttribute("cy", node.y);
            circulo.setAttribute("r", "20");
            
            let corFill = "#3b82f6";
            if (node.estado === 'inserido') corFill = "#22c55e";
            if (node.estado === 'desbalanceado') corFill = "#ef4444";
            if (node.estado === 'rotacionado') corFill = "#a855f7";
            
            circulo.setAttribute("fill", corFill);
            circulo.setAttribute("stroke", "#ffffff");
            circulo.setAttribute("stroke-width", "2");
            g.appendChild(circulo);

            let texto = document.createElementNS("http://www.w3.org/2000/svg", "text");
            texto.setAttribute("x", node.x);
            texto.setAttribute("y", node.y + 5);
            texto.setAttribute("text-anchor", "middle");
            texto.setAttribute("fill", "#ffffff");
            texto.setAttribute("font-size", "13");
            texto.setAttribute("font-weight", "bold");
            texto.textContent = node.val;
            g.appendChild(texto);

            // Rótulos detalhados AVL (Altura, FB e Ramos Esquerda/Direita)
            if (!isBst) {
                let he = altura(node.esq);
                let hd = altura(node.dir);
                let fb = he - hd;

                let badge = document.createElementNS("http://www.w3.org/2000/svg", "text");
                badge.setAttribute("x", node.x + 24);
                badge.setAttribute("y", node.y - 10);
                badge.setAttribute("fill", Math.abs(fb) > 1 ? "#ef4444" : "#94a3b8");
                badge.setAttribute("font-size", "10");
                badge.setAttribute("font-weight", "bold");
                badge.textContent = `H:${node.altura} | FB:${fb} (E:${he}, D:${hd})`;
                g.appendChild(badge);

                if (Math.abs(fb) > 1) {
                    let alerta = document.createElementNS("http://www.w3.org/2000/svg", "text");
                    alerta.setAttribute("x", node.x - 32);
                    alerta.setAttribute("y", node.y - 10);
                    alerta.textContent = "⚠️";
                    g.appendChild(alerta);
                }
            }

            svg.appendChild(g);
            desenharNos(node.esq);
            desenharNos(node.dir);
        }
        desenharNos(raiz);
    }

    function atualizarTrilhaHistorico() {
        let trilha = document.getElementById('historyTrail');
        trilha.innerHTML = '<span class="history-label">Trilha de Inserções:</span>';

        if (valoresInseridos.length === 0 && roteiroSugerido.length === 0) {
            trilha.innerHTML += '<span style="color: var(--text-muted); font-size: 0.85rem;">(Árvore vazia)</span>';
            return;
        }

        valoresInseridos.forEach((val) => {
            let pill = document.createElement('div');
            pill.className = 'pill active';
            pill.textContent = val;
            trilha.appendChild(pill);
        });

        if (roteiroSugerido.length > 0 && indiceSugerido < roteiroSugerido.length) {
            let proximoVal = roteiroSugerido[indiceSugerido];
            let pillSug = document.createElement('div');
            pillSug.className = 'pill suggested';
            pillSug.textContent = `👉 Digite: ${proximoVal}`;
            trilha.appendChild(pillSug);
        }
    }

    function atualizarInterface() {
        atualizarTrilhaHistorico();

        function contarBst(n) { return n ? 1 + contarBst(n.esq) + contarBst(n.dir) : 0; }
        document.getElementById('statBstNodos').textContent = `Nós: ${contarBst(arvoreBstGlobal)}`;

        document.getElementById('statRotSimples').textContent = totalRotSimples;
        document.getElementById('statRotDuplas').textContent = totalRotDuplas;

        desenharArvoreSVG(arvoreBstGlobal, 'svgBst', true);
        
        let snapAtual = snapshots[indiceSnapshotAtual];
        let arvoreAtualSnapshot = snapAtual ? snapAtual.arvore : null;
        desenharArvoreSVG(arvoreAtualSnapshot, 'svgAvl', false, snapAtual);

        let totalPassos = snapshots.length;
        document.getElementById('stepCounter').textContent = `Passo ${indiceSnapshotAtual + 1} de ${totalPassos}`;
        
        if (snapAtual) {
            document.getElementById('diagnosticBox').innerHTML = `🔍 ${snapAtual.mensagem}`;
        }
    }

    function proximoPasso() {
        if (indiceSnapshotAtual < snapshots.length - 1) {
            indiceSnapshotAtual++;
            atualizarInterface();
        }
    }

    function passoAnterior() {
        if (indiceSnapshotAtual > 0) {
            indiceSnapshotAtual--;
            atualizarInterface();
        }
    }

    function togglePlay() {
        if (timerPlay) {
            pararPlay();
        } else {
            document.getElementById('btnPlay').textContent = '⏸ Pausar';
            timerPlay = setInterval(() => {
                if (indiceSnapshotAtual < snapshots.length - 1) {
                    indiceSnapshotAtual++;
                    atualizarInterface();
                } else {
                    pararPlay();
                }
            }, 1400);
        }
    }

    function pararPlay() {
        if (timerPlay) {
            clearInterval(timerPlay);
            timerPlay = null;
            let btn = document.getElementById('btnPlay');
            if (btn) btn.textContent = '▶ Play Auto';
        }
    }

    reiniciarTudo();
