const worked=[
['FACD → F=15, A=10, C=12, D=13','1111 1010 1100 1101'],
['Cycles = 3 M × 2 + 1 M × 6 = 12 M\nCPI = 12 / 4 = 3\nTime @ 2 GHz = 12 M / 2 G','6 ms'],
['X : A ← B\n¬X · Y : A ← C\nX = Y = 1','A ← B'],
['A = 0101, B = 0011\nY = NOT B = 1100\nF = 0101 + 1100 + 1','0010'],
['li $s0, -3\nli $s1, -1\nmove $v0, $s0\nslt $t0, $v0, $s1\nbeq $t0, $zero, done\nmove $v0, $s1\ndone: nop','$v0 = −1'],
['li $s0, 243\nandi $t0, $s0, 1\nbeq $t0, $zero, even\nmove $s3, $s0\nj done\neven: move $s2, $s0\ndone: nop','$t0 = 1 → $s3 = 243'],
['# $s0 → [5, 3, 2, 0]\nlw $t0, 0($s0)\nlw $t1, 4($s0)\nlw $t2, 8($s0)\nadd $t3, $t0, $t1\nadd $t3, $t3, $t2\nsw $t3, 12($s0)','M[$s0 + 12] = 10'],
['A = 300, M[300] = 140, R1 = 85\nDirect EA = A\nIndirect EA = M[A]\nIndexed EA = A + R1','300 · 140 · 385'],
['n = 8, k = 4, stages = 2,3,4,2 ns\nlatch = 1 ns\ntp = 4 + 1 = 5 ns\nT = (8 + 4 − 1) × 5','55 ns'],
['li $a0, 5\nli $a1, 3\nli $a2, 4\nli $a3, 1\njal diff\nsll $s0, $v0, 1\nj done\ndiff: add $t0, $a0, $a1\nadd $t1, $a2, $a3\nsub $v0, $t0, $t1\njr $ra\ndone: nop','$v0 = 3 → $s0 = 6']
]
