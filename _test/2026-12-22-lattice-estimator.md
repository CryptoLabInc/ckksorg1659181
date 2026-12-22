---
layout: post
title: >
  Design and Limitations of the Lattice Estimator
date: 2026-12-22 00:00:00-0000
description: >
  TL;DR: We turn our attention to the foundations of lattice-based cryptography: parameter selection. Selecting secure parameters for Learning with Errors (LWE) and related problems is hard, because security, correctness, and performance have to be balanced against each other. The lattice-estimator is the standard open-source Python tool for estimating the concrete security of LWE, NTRU, and SIS instances against known lattice attacks and supports multiple noise distributions, BKZ simulators, and reduction cost models. Its output is merely an estimate, however, and it has clear limits: the regime of Fully Homomorphic Encryption (FHE), with a large dimension, a large modulus, and sparse secrets is not as well understood as the regime of, say ML-KEM and ML-DSA; it analyzes every instance as unstructured LWE, while module structure can give a speed-up of a couple of bits; and its estimates for dual attacks are currently unreliable. In this post, we explore what the estimator does, which attacks it models, and what protocol designers must keep in mind when using it.
author: Ludo Pulles
tags:
categories:
related_posts: false
toc:
  sidebar: right
giscus_comments: true
---

<!-- TODO: homepage link and affiliation for Ludo (ask in step-1 email) -->
* Written by Ludo Pulles
* About the lattice-estimator (Available at [https://github.com/malb/lattice-estimator](https://github.com/malb/lattice-estimator))

_TL;DR: We turn our attention to the foundations of lattice-based cryptography: parameter selection. Selecting secure parameters for Learning with Errors (LWE) and related problems is hard, because security, correctness, and performance have to be balanced against each other. The `lattice-estimator` is the standard open-source Python tool for estimating the concrete security of LWE, NTRU, and SIS instances against known lattice attacks and supports multiple noise distributions, BKZ simulators, and reduction cost models. Its output is merely an estimate, however, and it has clear limits: the regime of Fully Homomorphic Encryption (FHE), with a large dimension, a large modulus, and sparse secrets is not as well understood as the regime of, say ML-KEM and ML-DSA; it analyzes every instance as unstructured LWE, while module structure can give a speed-up of a couple of bits; and its estimates for dual attacks are currently unreliable. In this post, we explore what the estimator does, which attacks it models, and what protocol designers must keep in mind when using it._

---

## Introduction
In lattice-based cryptography, it is not so easy to compute the fine-grained security of a cryptographic scheme.
The security is based on the expected cost of running the best known attack.
Not only are there multiple attacks to consider, but each of them may also depend on multiple attack parameters that need to be optimized.
This covers not only the NIST post-quantum standardization efforts, such as ML-KEM/Kyber and ML-DSA/Dilithium, but also advanced cryptographic protocols, such as Fully Homomorphic Encryption (FHE).

Designing a secure scheme requires meticulously configuring multiple design parameters, such as the lattice dimension ($n$), the modulus ($q$), and the noise distribution standard deviation ($\sigma$).
These design parameters are chosen such that the scheme has good properties, such as being efficient in use, or having small key sizes.
Yet, security and correctness are fundamentally at odds: introducing more noise makes the underlying lattice problem harder for an adversary to solve, thereby increasing security, but it simultaneously raises the decryption failure rate to potentially unacceptable levels.

To safely navigate this multidimensional trade-off space, many people from the lattice-based cryptographic community rely on the `lattice-estimator`.
This tool is maintained by Martin Albrecht, and allows predicting the bit-security of lattice-based cryptographic schemes based on so-called LWE, NTRU, and SIS problems.
In this post, we will dive into the purpose of the `lattice-estimator`, the algorithmic attacks it simulates, and its fundamental limitations.

## Preliminaries: LWE and BKZ
Before understanding the estimator, we must understand its inputs and the metric it calculates.
The foundational hardness assumption of most modern lattice cryptography is the _Learning with Errors_ (LWE) problem.

__Definition 1 (LWE distribution).__ Consider these five parameters:

1. a prime number $q$,
2. an integer $n$,
3. a 'number of samples' $m \geq n$,
4. a secret distribution $\chi_s$ on $\mathbb{Z}^n$, and
5. an error distribution $\chi_e$ on $\mathbb{Z}^m$.

The _Learning with Errors (LWE) distribution_ is the pair $(A, b)$ obtained by first sampling $s \gets \chi_s$, $e \gets \chi_e$ and $A$ uniformly from ${(\mathbb{Z}/q\mathbb{Z})}^{m \times n}$ and then computing $b = As + e \bmod{q}$.

__Definition 2 (LWE problem).__ The (average case) _search-LWE problem_ asks, given as input a sample $(A, b)$ from the LWE distribution, to recover $s$.

**Note 1.** The LWE problem becomes harder, if we increase $n$, or *decrease* $q$. Regarding $m$, the LWE problem cannot become harder by increasing $m$, because there is a polynomial-time reduction from LWE for $m$ to LWE for $m-1$ by removing the last row from $A$ and the last coordinate from $b$ [MR09].

**Note 2.** In FHE people usually pick $\chi_e$ to be the _discrete Gaussian_ on $\mathbb{Z}^m$ with standard deviation $8/\sqrt{2\pi} \approx 3.19$ (or Gaussian width $8$), which is the distribution on $\mathbb{Z}^m$ that assigns to an integer vector $x_1, \ldots, x_m$ a probability proportional to $\exp\left(- \frac{\pi}{64} (x_1^2 + \cdots + x_m^2) \right)$.

Most efficient known attacks on LWE construct the lattice,

$$
\Lambda = \{ x \in \mathbb{Z}^m \mid \exists y \in \mathbb{Z}^n : x \equiv A y \pmod{q} \},
$$

and then solve the so-called _Closest Vector Problem_ (CVP), which means you find the lattice point $v \in \Lambda$ that is closest to $b$.
CVP can be solved by finding the shortest nonzero vector in the closely related lattice $$\Lambda' = \{ (v_1, v_2) \in \mathbb{Z}^m \times \mathbb{Z} \mid v_1 - v_2 b \in \Lambda \}$$, a problem which is called the _Shortest Vector Problem_ (SVP).
We note if $b = v + e$ with $v \in \Lambda$ and $e$ of small norm, then indeed $(e, 1) \in \Lambda'$ is of small norm as well.

### Finding a Shortest Lattice Point
We can find short lattice vectors using the so-called _block Korkine–Zolotarev_ (BKZ) algorithm.
BKZ depends on a parameter $\beta$ called 'block size', and operates by repeatedly solving SVP in smaller projected sublattices of dimension $\beta$.
By increasing $\beta$, BKZ requires more time, and outputs a shorter lattice point (or one of same norm).
To estimate the security of LWE parameters, we like to know the smallest value of $\beta$ for which the shortest vector is found, such that the secret $s$ can be recovered from it.

In these smaller projected sublattices, SVP is solved using lattice sieving (or lattice enumeration, but this is slower than sieving for large enough $\beta$).
Both the runtime and memory requirements of the fastest known lattice sieve [BDGL16] grow exponentially in the dimension $\beta$.
This memory requirement can be problematic in practice.
For example, the record of the largest executed sieve dimension was broken by investigating ways of efficiently accommodating all the sieving data on SSD disks [ZD26].
The security of LWE parameters is estimated conservatively by assuming an attacker could solve all challenges related to the memory requirements without any additional time-penalty.

There are quantum sieving algorithms that obtain a lower theoretic asymptotic time complexity compared to classical algorithms [LMvdP15,CL21].
Yet, such quantum algorithms require a large amount of Quantum Random Access Memory (QRAM), and they require there to be no quantum decoherence after many operations on the data, which poses great physical challenges.
NIST assumes, in its definition of a secure scheme, that a physical quantum computer can only run a circuit of a certain bounded depth (MAXDEPTH) due to these decoherence and error-correction overheads.
Therefore, lattice-based cryptography and the `lattice-estimator` mainly focus on classical attacks, although the estimator also contains a few quantum sieving cost models (see below).

In conclusion, the security of LWE parameters is almost entirely dictated by the minimum block size $\beta$ required to recover the shortest vector.
This block size can be translated into a concrete time complexity using a cost model for the classical (or quantum) lattice sieve.
The primary objective of the `lattice-estimator` is to find, for each known attack, the attack parameters (such as $\beta$) that minimize this cost.

## The Lattice Estimator
The `lattice-estimator` is an open-source Python framework hosted on [GitHub](https://github.com/malb/lattice-estimator) that evaluates the concrete security of LWE, NTRU, and SIS problem instances.
This estimator is based on the earlier "LWE estimator" [APS15], and offers many more [features](#features).

> The main purpose of this estimator is to give designers an easy way to choose parameters resisting known attacks and to enable cryptanalysts to compare their results and ideas with other techniques known in the literature.

### Example Usage
For example, we can estimate the following LWE parameters:
```sage
from estimator import LWE, ND

params = LWE.Parameters(
    n=1024,
    m=1024,
    q=2**50,  # technically, we should use next_prime(2**50)
    Xs=ND.SparseTernary(32, 32),  # secret has 32 +1's, 32 -1's, and others are 0.
    Xe=ND.DiscreteGaussian(ND.stddevf(8)),  # 8/sqrt(2pi) ~ 3.19
)
LWE.estimate(params)
```
The output, using commit [83a08d](https://github.com/malb/lattice-estimator/commit/83a08dec25ee977bb93fecad0d6c43061e1a4172), is:
```
arora-gb             :: rop: ≈2^564.7, m: ≈2^320.4, dreg: 68, t: 14, mem: ≈2^254.0, tag: arora-gb, ↻: ≈2^310.7, ζ: 961, |S|: ≈2^169.7, prop: ≈2^-138.8
bkw                  :: rop: ≈2^167.5, m: ≈2^153.8, mem: ≈2^154.8, b: 3, t1: 0, t2: 28, ℓ: 2, #cod: 850, #top: 0, #test: 178, tag: coded-bkw
usvp                 :: rop: ≈2^66.9, red: ≈2^66.9, δ: 1.008361, β: 122, d: 1942, tag: usvp
bdd                  :: rop: ≈2^66.2, red: ≈2^66.1, svp: ≈2^62.7, β: 119, η: 145, d: 1955, tag: bdd
bdd_hybrid           :: rop: ≈2^66.2, red: ≈2^65.9, svp: ≈2^63.5, β: 105, η: 18, ζ: 122, |S|: ≈2^37.9, d: 1795, prob: 0.294, ↻: 14, tag: hybrid
dual                 :: rop: ≈2^68.2, mem: ≈2^38.4, m: 968, β: 123, d: 1992, ↻: 1, tag: dual
dual_hybrid          :: rop: ≈2^66.2, red: ≈2^66.2, guess: ≈2^56.3, β: 116, p: 2, ζ: 0, t: 40, β': 143, N: ≈2^29.5, m: 1024
```
In this case, we observe that the three best attacks are 'bdd', 'bdd_hybrid' (later referred to as `primal_hybrid`) and 'dual_hybrid', each costing $2^{66.2}$ "ring operations" (rop), where a ring operation should be understood as an addition or multiplication of two numbers modulo $q$.
Even though security is normally measured in terms of the minimal number of gates of any circuit breaking the scheme, we note that these toy parameters are insecure with respect to, e.g., the NIST level 1 security definition, which requires any attack to be more costly than breaking AES-128.

Focusing on the 'bdd_hybrid' attack, if you want to run the attack, it is best to use a block size `β: 105` in BKZ.
Moreover, this attack initially had a success probability of `prob: 0.294`, and the final cost of $2^{66.2}$ is the result of repeating this initial attack `↻: 14` times (with different randomness), which boosts the overall success probability to $99\%$.

### Features
The `lattice-estimator` is designed to be a versatile tool:

1. **Noise Distributions**

    The older codebase did not support many types of secret/error distributions, requiring users sometimes to approximate the distribution by a normal distribution.
    As seen in schemes like Kyber, real-world implementations rely on discrete distributions, such as the Centered Binomial Distribution (CBD).
    Furthermore, FHE schemes frequently utilize sparse and/or ternary distributions for performance reasons.
    The `lattice-estimator` [supports](https://github.com/malb/lattice-estimator/blob/main/estimator/nd.py) all of these specific discrete distributions.
2. **BKZ Simulators**

    In older models, cryptanalysts estimated the shape of a lattice basis after BKZ reduction using the _Geometric Series Assumption_ (GSA).
    The GSA assumes that the norms of the Gram–Schmidt orthogonalized basis vectors decay perfectly geometrically.
    While computationally simple, the GSA is known to be imprecise in many settings, such as LWE with small $q$ and small $\beta$.
    The `lattice-estimator` [supports](https://github.com/malb/lattice-estimator/blob/main/estimator/simulator.py) multiple simulators of the norms of the Gram–Schmidt basis after BKZ, notably the Chen–Nguyen simulator [CN11].
    This simulator accounts for the full Gram–Schmidt profile, significantly improving the accuracy of the $\beta$ predictions.
3. **Multiple Reduction Cost Models**

    The estimator [supports](https://github.com/malb/lattice-estimator/blob/main/estimator/reduction.py) many cost models of BKZ and LLL basis reduction algorithms.
    Note that many serve a historical role, since the dimensions for free (d4f) technique [Ducas18] provides significant practical saving on the sieving dimension.
    The default reduction model `RC.MATZOV` uses d4f.
    Reduction models for quantum sieving are: `RC.LaaMosPol14` and `RC.ChaLoy21`.
4. **Expansion to NTRU and SIS**

    While the `LWE-estimator` was focused on LWE, the `lattice-estimator` also contains specific attacks on NTRU and the Short Integer Solution (SIS) problem.
    This allows one to estimate the security of schemes like Falcon (NTRU) and Dilithium (SIS).

## Attacks on LWE
The `lattice-estimator` currently provides estimates of seven different attacks against LWE.
Two of these, `arora-gb` and `bkw` are an algebraic attack and combinatorial attack, respectively.
Generally these attacks are not the best for LWE parameters used in PQC or FHE, so we will not focus on these two attacks here.
Instead, we will look into the attacks that use lattice reduction.

### Primal Attack (uSVP)
The primal attack is historically the baseline benchmark for LWE parameter sets.
Given an LWE instance, the `usvp` attack considers the lattices

$$
\begin{aligned}
\Lambda &= \{ x \in \mathbb{Z}^m \mid \exists y \in \mathbb{Z}^n : x \equiv A y \pmod{q} \}, \quad \text{and} \\
\Lambda' &= \{ (v_1, v_2) \in \mathbb{Z}^m \times \mathbb{Z} \mid v_1 - v_2 b \in \Lambda \}
\end{aligned}
$$

from before.
Now, $\Lambda'$ is a so-called unique-SVP instance, because the expected shortest vector, $(e, 1)$ is unusually short; much shorter than what you would expect from a 'random lattice'.
This makes the SVP instance easier to solve than worst-case.
The estimator determines the smallest block size $\beta$ that needs to be used in BKZ before one notices this unusually short solution inside a projected sublattice, which is the so-called "ADPS16 methodology" [ADPS16].

**Note 3.** Actually, the definition of $\Lambda'$ is not entirely correct in theory, cf. [LM09], but works in practice.
Namely, if we change $\Lambda'$ such that $v_2 \in M \mathbb{Z}$ and $v_1 - v_2 b / M \in \Lambda$ holds for some $M \approx \lVert e \rVert$, then it can be proven that the shortest vector of $\Lambda'$ really *is* $(e, M)$.
In practice, $M=1$ seems to work [AGVW17].

**Note 4.** When the secret has a smaller variance than the error, it is better to consider a different lattice instead of $\Lambda$, which is of dimension $m + n$ and exploits the smallness of $s$ [BG14]:

$$
\Lambda = \{ (x, y) \in \mathbb{Z}^m \times \xi \mathbb{Z}^n \mid x \equiv A \cdot (y/\xi) \pmod{q} \},
$$

for some scaling factor $\xi$ that is optimal around $\xi = \sigma_e / \sigma_s > 1$.
The estimator automatically picks this lattice if it is better.

#### BDD Attack
The `lattice-estimator` also estimates the Primal BDD or `bdd` attack, which is a generalization of the uSVP attack.
Because BKZ makes many calls to a SVP oracle in dimension $\beta$, we may obtain a lower attack cost by decreasing $\beta$, while increasing the dimension $\eta \geq \beta$ of the final SVP call, which detects the unusually short vector.
The `lattice-estimator` attributes this approach to Liu and Nguyen [LN13]. Note that the estimator does not estimate enumeration but the (faster) sieving, making it 'up-to-date' with the latest insights.

### Dual Attack
Instead of searching for a short vector directly in the primal lattice using lattice reduction, the dual attack searches for (many) short vectors $w$ in the dual lattice.
A sufficiently short $w$ allows one to distinguish (with a small advantage) between the LWE distribution $(A, b)$, and uniform random $(A, b)$ on $(\mathbb{Z}/q\mathbb{Z})^{m \times (n+1)}$.
The estimator determines the best block size $\beta$, which then determines the shortness of the dual vectors, and (if a lattice sieve is used) how many dual vectors are provided.
Based on the computed distinguishing advantage, one can then estimate how many trials need to be performed to obtain $99\%$ success probability.

In 2022, MATZOV improved the dual attack by combining a Fast Fourier Transform with modulus switching [MATZOV22].
Their report noticeably lowered the estimated bit-security of NIST post-quantum candidates such as Kyber (ML-KEM).
However, later analysis showed that the success probability of this attack was computed under an independence assumption that does not hold, causing the distinguishing advantage to be smaller than what MATZOV assumed [DP23].
Consequently, the success probability of the dual-sieve-FFT attack was overestimated, so the dual estimates should be treated with caution.
While multiple solutions have been proposed to analyse distinguishing [BW25,CMST25,DP26], the precise impact on concrete security levels is still unknown, and the estimator requires an update.

### Hybrid Attacks
The `lattice-estimator` contains two hybrid attacks, `primal_hybrid` and `dual_hybrid`, which hybridize the above Primal and Dual attack, respectively, with combinatorial methods.
Hybrid attacks may perform better than their plain lattice equivalent, when the secret is sparse or small, for example in the case of an FHE scheme such as CKKS.
After guessing a portion of the sparse secret using combinatorics, one can use lattice reduction to recover the correct guess.
Namely, let us split up the LWE secret as $s = (s_l, s_g)^T$ and decompose $A$ by $A = [A_l \,\vert\, A_g]$, where $s_g$ has length $n_g < n$ and $A_g$ has dimensions $m \times n_g$.
Observe that $b = A_l s_l + A_g s_g + e$ so $b - A_g s_g$ is close to a lattice point in 

$$\Lambda = \{ x \in \mathbb{Z}^m \mid \exists y \in \mathbb{Z}^{n-n_g} : x \equiv A_l y \pmod{q} \},$$

whereas for any other guess $s' \neq s_g$, the point $b - A_g s'$ is far from $\Lambda$.
The primal and dual attack can both be adapted to solve a distinguishing problem instead of a search problem, and answer this question whether for a certain guess $s'$ the point $b - A_g s'$ is close to the lattice, which in turn is correlated to $s'$ being the correct guess $s_g$.

The enumeration of guessing can be further improved by a Meet-in-the-Middle (MitM) approach.
The idea behind MitM is to not simply enumerate over *all* $s'$ in the search space $\mathcal{S}$, but instead to replace $\mathcal{S}$ by two smaller sets $\mathcal{S}_1, \mathcal{S}_2$, each of size $$\approx\sqrt{\#\mathcal{S}}$$ such that there exist $s_1 \in \mathcal{S}_1$ and $s_2 \in \mathcal{S}_2$ for which $s_g = s_1 + s_2 \in \mathcal{S}$ holds.
In particular, since $b - A_g s_g$ is expected to be close to a lattice point, we expect that $b - A_g s_1$ to be close to $A_g s_2 + v$ for some lattice point $v \in \Lambda$.
By assigning to each guess in $\mathcal{S}_1$ and $\mathcal{S}_2$ a bucket such that nearby points end up in the same bucket (with high probability), we can now find a collision $(s_1, s_2)$ in a bucket and check whether $s_g = s_1 + s_2$ in a time that is roughly $$\sqrt{\#\mathcal{S}}$$.
Note, however, that this is only the high-level idea, and there are many subtleties missing here.
One subtlety is that we need to rely, for the probability that such $s_1, s_2$ fall in the same bucket, on strong heuristics that are not thoroughly tested yet.

The `primal_hybrid` estimator accepts two flags as input, which are on by default.
By specifying `mitm=False`, you obtain an estimate of the attack in which the guessing part does not use MitM.
By specifying `babai=False`, you obtain an estimate of the attack in which the verification of a guess is not done with Babai's Nearest Plane algorithm but with a more expensive CVP solver.
Note that `mitm=True, babai=False` is currently not reliable, because the success probability is not computed in this case.

## Limitations of the Lattice Estimator
While the `lattice-estimator` is an indispensable engineering tool, it is critical for researchers to understand that its output is a heuristic estimate, not an absolute mathematical proof.
Therefore, output numbers need to be taken with a pinch of salt, and schemes preferably need to be designed with some security margin.

### 1. FHE Regime Differs from PQC
The LWE parameters used in FHE are very different from those used in PQC schemes: FHE uses a large dimension $n$ and extremely large modulus $q$.
Moreover, schemes such as CKKS, in particular when bootstrapping, often employ sparse secrets to make homomorphic operations feasible.
This regime used in FHE is not fully understood yet.

For instance, many of the record-BKZ computations work in a dimension that is slightly higher than the block size.
Instead, in the FHE regime, $\beta$ is much smaller than $n$, and not many experiments have been performed in this regime.
When running BKZ with small block size, one may also need to consider the time that BKZ calls the LLL algorithm, which has a runtime polynomial in $n$ (and $\log q$) so perhaps the runtime is slightly higher.
Despite the polynomial runtime of LLL, available tools were already slow in dimension $1000$.
Recently, new and faster tools for LLL reduction have appeared, making this regime ready for experimenting [RH23,DPS25].

Because the secret is sparse and small in FHE, hybrid attacks (`primal_hybrid` and `dual_hybrid`) may very well be more efficient than plain lattice attacks (`usvp`, `bdd` and `dual`) in this regime.
Furthermore, the MitM hybrid may be optimized by repeating the MitM in a tree-like fashion; this combinatorial attack is called Meet-LWE [May21].
Hybrids of Meet-LWE, and primal [HKLS26] or dual [BLLW22] have been proposed, but these have received mixed acceptance by the cryptographic community: these works use stronger heuristics than what is already used in the MitM setting, and there have not been any big implementations/experiments testing those heuristics yet.
Additionally, if such Meet-LWE attack performs better, it is of course desirable to have estimated costs of these attacks in the `lattice-estimator`.
This may in fact be difficult as these advanced attacks have many attack parameters to optimize over; the Primal Meet-LWE hybrid [HKLS26] comes with an estimation script that already requires many hours to estimate the attack on one LWE parameter set.
Note, already that, when selecting FHE parameters, it may be tempting to skip estimating the lattice-estimator's cost of the `primal_hybrid` attack (with `mitm=True`), but this one is likely to perform better than the plain hybrid ones, causing the FHE parameters to be weaker than intended.

### 2. Module Structure vs. Unstructured LWE
In many LWE-based schemes, we work with an extra algebraic structure, e.g., over the cyclotomic ring $\mathbb{Z}[X]/(X^{2^k}+1)$ of degree $2^k$.
This so-called "module structure" allows for a much more compact representation of an instance, and allows for very efficient multiplication operations using NTTs and FFTs on a constructive side.
On the attack side, however, a joint paper has recently shown how to use the ring structure in the primal and dual hybrid attacks to obtain a speed-up of a couple bits [HJO26] over its unstructured counterpart.
This paper is the main topic of the [previous blog post](https://ckks.org/blog/2026/sparse-RLWE-security/).

As of now, LWE parameters cannot be defined with extra module structure in the `lattice-estimator`, and instances are always analyzed as unstructured LWE instances.
According to the previous blog post, the plan to include the attack that uses the module structure is on the lattice-estimator's roadmap.

### 3. Dual Estimates
The issues with MATZOV's dual attack, [discussed before](#dual-attack), impact the validity of the `dual_hybrid` [estimate](https://github.com/malb/lattice-estimator/blob/d85763729cf7df72975a7a4328e50917c6118988/estimator/lwe_dual.py#L502).
Note, that the `RC.MATZOV` reduction cost of sieving is perfectly valid: in the same paper, MATZOV refined the cost analysis of sieving [MATZOV22].
For the `dual_hybrid`, we currently do not have any reliable estimators yet.

## Conclusion
The `lattice-estimator` gives designers of LWE, NTRU, and SIS-based schemes a tool to estimate the cost of the best known lattice attacks, so they do not have to implement and optimize each attack by hand.
It is a good starting point for parameter selection, even when one likes to use specific noise distributions, BKZ simulators, and/or reduction cost models.
Its output still remains nevertheless an estimate of the cost of attacks known today, and this post showed where it falls short.
The FHE regime is not as well understood as the regime of ML-KEM and MLDSA, and the hybrid attacks, including their MitM variants, need to be estimated with care.
We hope the `lattice-estimator` will soon include the concrete speed-ups from module structure from recent works.
Additionally, the dual attack estimates are unreliable, until the estimator is updated to account for the issues in MATZOV's analysis of their dual attack.
Parameter selection therefore remains a task that still requires care: after obtaining all estimates, try to keep a security margin.

## References

[ADPS16] E. Alkim, L. Ducas, T. Pöppelmann, and P. Schwabe, "[Post-Quantum Key Exchange—A New Hope](https://www.usenix.org/conference/usenixsecurity16/technical-sessions/presentation/alkim)." USENIX Security 2016.

[AGVW17] M. R. Albrecht, F. Göpfert, F. Virdia, and T. Wunderer, "[Revisiting the Expected Cost of Solving uSVP and Applications to LWE](https://doi.org/10.1007/978-3-319-70694-8_11)." ASIACRYPT 2017.

[APS15] M. R. Albrecht, R. Player, and S. Scott, "[On the Concrete Hardness of Learning with Errors](https://doi.org/10.1515/jmc-2015-0016)." Journal of Mathematical Cryptology, 9(3), 2015.

[BDGL16] A. Becker, L. Ducas, N. Gama, and T. Laarhoven, "[New Directions in Nearest Neighbor Searching with Applications to Lattice Sieving](https://dl.acm.org/doi/10.5555/2884435.2884437)." SODA 2016.

[BG14] S. Bai and S. D. Galbraith, "[Lattice Decoding Attacks on Binary LWE](https://doi.org/10.1007/978-3-319-08344-5_21)." ACISP 2014.

[BLLW22] L. Bi, X. Lu, J. Luo, and K. Wang, "[Hybrid Dual and Meet-LWE Attack](https://doi.org/10.1007/978-3-031-22301-3_9)." ACISP 2022.

[BW25] K. Bashiri and A. Wiemers, "[On the Independence Heuristic in the Dual Attack](https://doi.org/10.1515/jmc-2024-0028)." Journal of Mathematical Cryptology, 19(1), 2025.

[CL21] A. Chailloux and J. Loyer, "[Lattice Sieving via Quantum Random Walks](https://doi.org/10.1007/978-3-030-92068-5_3)." ASIACRYPT 2021.

[CMST25] K. Carrier, C. Meyer-Hilfiger, Y. Shen, and J.-P. Tillich, "[Assessing the Impact of a Variant of MATZOV's Dual Attack on Kyber](https://doi.org/10.1007/978-3-032-01855-7_15)." CRYPTO 2025.

[CN11] Y. Chen and P. Q. Nguyen, "[BKZ 2.0: Better Lattice Security Estimates](https://doi.org/10.1007/978-3-642-25385-0_1)." ASIACRYPT 2011.

[DP23] L. Ducas and L. N. Pulles, "[Does the Dual-Sieve Attack on Learning with Errors Even Work?](https://doi.org/10.1007/978-3-031-38548-3_2)" CRYPTO 2023.

[DP26] L. Ducas and L. N. Pulles, "[Accurate Score Prediction for Dual-Sieve Attacks](https://doi.org/10.1007/s00145-025-09560-7)." Journal of Cryptology, 39, 2026.

[DPS25] L. Ducas, L. N. Pulles, and M. Stevens, "[Towards a Modern LLL Implementation](https://doi.org/10.1007/978-981-95-5099-9_3)." ASIACRYPT 2025.

[Ducas18] L. Ducas, "[Shortest Vector from Lattice Sieving: A Few Dimensions for Free](https://doi.org/10.1007/978-3-319-78381-9_5)." EUROCRYPT 2018.

[HJO26] J. Hou, H. Jiang, and T. Ogilvie, "[Careful with the Ring! Concrete Hardness Gaps Between LWE and MLWE](https://doi.org/10.1007/978-3-032-35377-1_15)." CRYPTO 2026.

[HKLS26] M. Hhan, J. Kim, C. Lee, and Y. Son, "[A Hybrid of Lattice-Reduction and Meet-LWE via Near-Collision on Babai's Plane](https://doi.org/10.1007/s10623-026-01813-1)." Designs, Codes and Cryptography, 94, 2026.

[LM09] V. Lyubashevsky and D. Micciancio, "[On Bounded Distance Decoding, Unique Shortest Vectors, and the Minimum Distance Problem](https://doi.org/10.1007/978-3-642-03356-8_34)." CRYPTO 2009.

[LMvdP15] T. Laarhoven, M. Mosca, and J. van de Pol, "[Finding Shortest Lattice Vectors Faster Using Quantum Search](https://doi.org/10.1007/s10623-015-0067-5)." Designs, Codes and Cryptography, 77, 2015.

[LN13] M. Liu and P. Q. Nguyen, "[Solving BDD by Enumeration: An Update](https://doi.org/10.1007/978-3-642-36095-4_19)." CT-RSA 2013.

[MATZOV22] MATZOV, "[Report on the Security of LWE: Improved Dual Lattice Attack](https://doi.org/10.5281/zenodo.6412487)." Technical report, Zenodo, 2022.

[May21] A. May, "[How to Meet Ternary LWE Keys](https://doi.org/10.1007/978-3-030-84245-1_24)." CRYPTO 2021.

[MR09] D. Micciancio and O. Regev, "[Lattice-Based Cryptography](https://doi.org/10.1007/978-3-540-88702-7_5)." In Post-Quantum Cryptography, Springer, 2009.

[RH23] K. Ryan and N. Heninger, "[Fast Practical Lattice Reduction Through Iterated Compression](https://doi.org/10.1007/978-3-031-38548-3_1)." CRYPTO 2023.

[ZD26] Z. Zhao and J. Ding, "[Towards Large-Scale Lattice Attack: New Lattice Records by Disk-Based Sieving](https://doi.org/10.1007/978-3-032-25327-9_6)." EUROCRYPT 2026.
