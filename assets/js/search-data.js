// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-home",
    title: "home",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-blog",
          title: "blog",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/blog/";
          },
        },{id: "nav-software",
          title: "software",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/software/";
          },
        },{id: "post-recent-advances-in-threshold-fhe-t-out-of-n-decryption-and-distributed-key-generation",
        
          title: "Recent Advances in Threshold FHE: t-out-of-n Decryption and Distributed Key Generation",
        
        description: "TL;DR: We study t-out-of-n threshold FHE, in which any t out of n parties can decrypt. When the set of decryptors is fixed before decryption (synchronous setting), we show that prior efficient schemes are vulnerable to key-recovery attacks when honest parties partially decrypt the same ciphertext for different sets of decryptors, e.g., when decryption is retried after a party drops out, and we fix them at essentially no cost using pseudorandom masks. When it is not (asynchronous setting), we give Shamir-based constructions over BFV, BGV and CKKS with significantly smaller moduli, as well as the first Shamir-based construction achieving strong simulation security. Finally, we show how to generate threshold-CKKS keys without a trusted dealer, while keeping bootstrapping as efficient as in single-key CKKS.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/survey-threshold/";
          
        },
      },{id: "post-reevaluating-the-security-of-sparse-secret-ring-learning-with-errors",
        
          title: "Reevaluating the Security of Sparse Secret Ring Learning with Errors",
        
        description: "TL;DR: Sparse secret keys reduce noise growth and make bootstrapping cheaper in CKKS, and their security is usually estimated by treating RLWE as if it were plain LWE. We show that this overestimates security: an attacker can rotate a sparse RLWE secret, which makes hybrid guessing attacks much more effective and costs up to 14 bits of security. Under this attack, the sparse parameters used by default in HEaaN and Lattigo, and in two benchmark submissions, fell below 128-bit security at the time of our analysis. In this post, we explain how hybrid attacks work, why the ring structure helps the attacker, and what this means for parameter selection.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/sparse-RLWE-security/";
          
        },
      },{id: "post-accelerating-ckks-on-gpus-with-cheddar-and-theodosian",
        
          title: "Accelerating CKKS on GPUs with Cheddar and Theodosian",
        
        description: "TL;DR: Modern GPUs provide enormous parallel computation capability, making them an attractive platform for accelerating CKKS. However, achieving high performance requires redesigning both the cryptographic algorithms and the GPU implementation together rather than simply porting CPU code. In this post, I introduce Cheddar, a GPU-native CKKS library based on a 32-bit RNS construction that achieves state-of-the-art performance, and Theodosian, which shows that modern GPU implementations are no longer compute-bound but instead limited by on-chip L2 cache bandwidth. Together, these works illustrate both how far GPU acceleration has come and where the next performance barriers lie.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/CKKS-on-GPU/";
          
        },
      },{id: "post-fhe-for-simd-arithmetic-logic-units-with-amortized-o-1-bootstrapping-per-ciphertext",
        
          title: "FHE for SIMD Arithmetic Logic Units with Amortized O(1) Bootstrapping per Ciphertext",
        
        description: "TL;DR: We propose a new CKKS-compatible encoding framework that supports both arithmetic and Boolean operations for a vector of, for example, 64-bit integers. The key idea is using multiple complex slots to represent one integer, with a special ring isomorphism to maintain the desired integer arithmetic. For arithmetic-only workloads, each refreshing requires only two bootstrapping operations for one ciphertext. For Boolean operations, the arithmetic-to-Boolean conversion can batch $O(n)$ ciphertexts, resulting in amortized $O(1)$ bootstrapping per ciphertext. The prototype is available at .",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/fhe-simd-alu/";
          
        },
      },{id: "post-faster-bootstrapping-for-ckks-with-less-modulus-consumption",
        
          title: "Faster Bootstrapping for CKKS with Less Modulus Consumption",
        
        description: "TL;DR: To improve efficiency and reduce the modulus consumption in standard CKKS bootstrapping, we propose two novel core techniques: level-conserving rescaling (LCR) and aggregated key-switching (AKS), which act on the matrix-vector multiplications in linear transformations and can be further combined into the lossless LCR+AKS. The contributions enable bootstrapping that consumes one fewer modulus level, improves throughput by 20%–35%, and reduces CtS rotation key size by 11.9%–15.2%, while preserving identical precision and failure probability.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/less-mod-ckks/";
          
        },
      },{id: "post-on-the-in-security-of-approximate-computation-protocols-from-ckks",
        
          title: "On the (In)security of Approximate Computation Protocols from CKKS",
        
        description: "TL;DR: Recent advances in approximate HE, particularly CKKS, have significantly advanced the practicality of secure computation involving approximate arithmetic. However, the inherent errors introduced by CKKS pose substantial challenges in the security analysis and protocol design.  We investigate the correctness and security of existing CKKS-based protocols relying on the noise smudging technique, in which each party independently samples exponentially large noise. We show that these constructions fail to achieve standard simulation-based security. To address this issue, we propose a collaborative sampling approach in which parties jointly generate additive shares of the smudging noise. We present concrete constructions for both asymmetric two-party and symmetric multiparty settings, together with formal ideal functionalities. Furthermore, we provide concrete implementations of round-efficient collaborative sampling protocols. As an alternative perspective, we show that existing protocols satisfy a weaker security notion called liberal security.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/Insecurity-ckks-protocol/";
          
        },
      },{id: "post-modern-construction-of-moduli-chain-in-heaan2",
        
          title: "Modern Construction of Moduli Chain in HEaaN2",
        
        description: "TL;DR: Every CKKS computation is built upon a sequence of moduli that predetermines the rescaling amount after each multiplication. A new CKKS library, HEaaN2, generalizes the construction of this parameter with a carefully designed scheme and API set. In this article, we break down the traditional construction of the moduli chain to derive the new one.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/heaan2-moduli-chain/";
          
        },
      },{id: "post-radixckks-a-general-framework-for-integer-computation-over-ckks",
        
          title: "RadixCKKS: A General Framework for Integer Computation over CKKS",
        
        description: "TL;DR: To handle large integers in FHE, a common approach is to decompose an integer into several small pieces, called digits, and perform computations based on them. One such approach is the radix-based approach, which decomposes a large integer into digits in base $B$ and carries out arithmetic on those digits via polynomial operations. However, after arithmetic operations, the resulting representation is no longer unique, which makes it difficult to directly perform non-arithmetic operations such as comparison or bitwise operations. The process of restoring such a disturbed digit representation back to its unique form is commonly called digit carry, and this step inherently requires non-arithmetic processing. In this post, we introduce a two-step homomorphic digit carry algorithm over CKKS. Our algorithm restores the digit representation to its unique form using $O(\log k)$ bootstrappings.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/radix-ckks/";
          
        },
      },{id: "post-verifiable-computation-for-ckks",
        
          title: "Verifiable Computation for CKKS",
        
        description: "TL;DR: Homomorphic Encryption (HE) enables computing over encrypted data but, by itself, provides no guarantees that the computation was honestly executed. One can build &quot;Verifiable HE&quot; (vHE) using SNARKs, but efficiently combining HE and SNARKs in practice is a major challenge. This work introduces a blueprint for building verifiable HE schemes and its efficient instantiation for CKKS. Our first step is to introduce a &quot;proof-friendly&quot; version of CKKS, which is more amenable to proof systems, while being only slightly slower than typical RNS CKKS implementations. We then show how the problem of proving correctness of computations for such proof-friendly HE schemes can be reduced to just two sets of arithmetic relations (containing equalities and inequalities). We show that if these are satisfied, it implies the correct execution of the HE evaluation. We design Polynomial Interactive Oracle Proofs (PIOPs) for efficiently proving these relations, and we show how they can be instantiated using standard proof components. Our final construction demonstrates the feasibility of building SNARKs for proving computation of full-fledged HE schemes, opening the path for building practical verifiable HE schemes.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/verifiable-ckks/";
          
        },
      },{id: "post-orion-a-fully-homomorphic-encryption-framework-for-deep-learning",
        
          title: "Orion: A Fully Homomorphic Encryption Framework for Deep Learning",
        
        description: "TL;DR: Orion is a framework that compiles PyTorch neural network models into efficient CKKS FHE programs for encrypted inference. Orion automatically handles low-level FHE details such as data packing, bootstrap placement, and precision management. Orion is open-sourced at: https://github.com/baahl-nyu/orion.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/orion/";
          
        },
      },{id: "post-dphe-protecting-server-privacy-in-ckks-based-protocols",
        
          title: "DPHE: Protecting Server Privacy in CKKS-based Protocols",
        
        description: "TL;DR: We investigate methods for protecting server privacy in CKKS-based protocols. Unlike exact homomorphic encryption schemes, formally defining security notions for the server is challenging in CKKS-based protocols due to the approximate nature of CKKS. We address this by introducing a new security notion called Differentially Private Homomorphic Encryption, which is motivated by differential privacy. Based on this notion, we construct a general compiler that transforms CKKS-based protocols into DPHE protocols. We also present the first zero-knowledge argument of knowledge for CKKS ciphertexts to protect server privacy against malicious clients.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/DPHE/";
          
        },
      },{id: "post-homomorphic-encryption-for-data-science",
        
          title: "Homomorphic Encryption for Data Science",
        
        description: "TL;DR: FHE has advanced significantly since its introduction fifteen years ago, yet it remains challenging to use efficiently. We examine methods addressing three of the major challenges faced by cryptographers and data scientists face when using FHE: data packing; polynomial approximations and data traversal.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/HE4DS/";
          
        },
      },{id: "post-a-novel-asymmetric-bsgs-polynomial-evaluation-algorithm-under-homomorphic-encryption",
        
          title: "A Novel Asymmetric BSGS Polynomial Evaluation Algorithm under Homomorphic Encryption",
        
        description: "TL;DR: We introduce a new polynomial evaluation algorithm under homomorphic encryption, namely the Asymmetric BSGS Algorithm. It is a generalization and specialization of the original Baby-Step Giant-Step algorithm in the leveled FHE computation model. Leveraging the observation that there is a difference in multiplicative depth between the baby-step set and the giant-step set, this algorithm significantly reduces the number of modulus and key switches required for dense polynomial evaluation from $O(\sqrt{d})$ to $O(d^{1/t})$, by adjusting the set decomposition method and relaxing the control of noise growth and ciphertext size in some calculations. Here, $d$ is the polynomial degree and $t$ is a small constant which, according to our experiments, is recommended to be chosen as $4$.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/asymmetric-BSGS-algorithm/";
          
        },
      },{id: "post-leveraging-discrete-ckks-to-bootstrap-in-high-precision",
        
          title: "Leveraging Discrete CKKS to Bootstrap in High Precision",
        
        description: "TL;DR: We introduce a new high-precision CKKS bootstrapping method. It leverages a novel Integer Cleaning strategy inspired by the Discrete CKKS technique and is implemented using the Grafting technique. We highlight its main building blocks and discuss its efficiency.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/high_prec_bootstrap/";
          
        },
      },{id: "post-convergent-evolution-why-secure-homomorphic-encryption-will-resemble-high-performance-gpu-computing",
        
          title: "Convergent Evolution: Why Secure Homomorphic Encryption Will Resemble High-Performance GPU Computing",
        
        description: "TL;DR: Fully Homomorphic Encryption (FHE) programming hits a fundamental Turing Barrier where secure computation forbids the dynamic branching that makes conventional software work, forcing it into a parallel-first paradigm surprisingly similar to the high-performance GPU model. This means the future of FHE isn&#39;t a magic compiler, but a hybrid architecture where a trusted client orchestrates complex logic, while an untrusted server executes simple, branchless secure kernels on encrypted data across a well-defined offloading boundary. Ultimately, developers must stop trying to translate old optimization habits and start redefining problems from the ground up, because in the world of FHE, performance isn&#39;t about pruning—it&#39;s about parallelism.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/convergent-evolution/";
          
        },
      },{id: "post-neujeans-fast-private-cnn-inference-by-fusing-convolutions-and-bootstrapping-in-fhe",
        
          title: "NeuJeans: Fast Private CNN Inference by Fusing Convolutions and Bootstrapping in FHE",
        
        description: "TL;DR: NeuJeans introduces a new “Coefficients-in-Slot” (CinS) encoding for CKKS. It rethinks how convolutions are laid out and fuses them with bootstrapping, cutting latency on big models like ResNet running over ImageNet.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/NueJeans/";
          
        },
      },{id: "post-ciphertext-ciphertext-matrix-multiplication-fast-for-large-matrices",
        
          title: "Ciphertext-Ciphertext Matrix Multiplication: Fast for Large Matrices",
        
        description: "TL;DR: We propose fast ciphertext-ciphertext matrix multiplication (CC-MM) algorithms for large matrices. Our algorithms consist of plaintext matrix multiplications (PP-MM) and ciphertext matrix transpose algorithms (C-MT). We introduce and utilize new fast C-MT algorithms for large matrices. By leveraging high-performance BLAS libraries to accelerate PP-MM, we implement large-scale CC-MM with substantial performance improvements.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/ccmm/";
          
        },
      },{id: "post-low-communication-threshold-fully-homomorphic-encryption",
        
          title: "Low Communication Threshold Fully Homomorphic Encryption",
        
        description: "TL;DR: We propose a solution based on fully homomorphic encryption for privately delegating computation over data from multiple clients to a trusted server. Our construction ensures that every client&#39;s data remains private to other participants (server and other clients) even if all but one clients collude against the non-colluding client. It is the first to achieve low communication between all parties, as we also prove that prior low communication solutions to this problem are insecure.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/threshold/";
          
        },
      },{id: "post-bootstrapping-discrete-data-with-ckks",
        
          title: "Bootstrapping Discrete Data with CKKS",
        
        description: "TL;DR: Recently, a new paradigm called discrete CKKS, which picks the best aspects of CKKS and other exact schemes has been suggested. To be more specific, it uses CKKS (a.k.a. the approximate homomorphic scheme) to compute over discrete data. In this article, we discuss the recent discrete bootstrapping in BKSS24 specifically designed for discrete CKKS.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/bootstrapping-discrete-data-with-ckks/";
          
        },
      },{id: "post-grafting-improving-performance-and-usability-of-homomorphic-encryption",
        
          title: "Grafting: Improving Performance and Usability of Homomorphic Encryption",
        
        description: "TL;DR: Grafting is a new approach for managing a CKKS ciphertext modulus. With so-called sprouts, we dedicate a few machine words to scaling and use word-sized primes for the remaining ciphertext modulus improving performance. With universal sprouts, we can represent any bit size up to the word size using powers-of-two and introduce arbitrary scaling for RNS-CKKS easing parameter and circuit design.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2025/grafting/";
          
        },
      },{id: "news-ckks-org-is-resleeved",
          title: 'CKKS.org is resleeved!',
          description: "",
          section: "News",},{id: "news-hyeongmin-choe-joins-as-new-co-editor",
          title: 'Hyeongmin Choe joins as new co-editor!',
          description: "",
          section: "News",},{id: "news-we-ve-enabled-giscus-on-ckks-org-you-can-now-leave-comments-and-reactions-using-your-github-account-hopefully-this-makes-it-easier-to-share-thoughts-ask-questions-and-start-conversations",
          title: 'We’ve enabled Giscus on ckks.org! You can now leave comments and reactions using...',
          description: "",
          section: "News",},{id: "news-keewoo-lee-is-phasing-out-his-role-as-a-co-editor-may-2025-jan-2026-we-are-deeply-grateful-for-his-dedication-from-the-very-beginning",
          title: 'Keewoo Lee is phasing out his role as a co-editor (May 2025 –...',
          description: "",
          section: "News",},{id: "news-guillaume-hanrot-joins-as-new-co-editor",
          title: 'Guillaume Hanrot joins as new co-editor!',
          description: "",
          section: "News",},{id: "news-damien-stehlé-is-stepping-down-his-role-as-a-co-editor-may-2025-may-2026-having-led-this-initiative-alongside-keewoo-from-the-very-beginning-we-are-deeply-grateful-for-his-immense-dedication",
          title: 'Damien Stehlé is stepping down his role as a co-editor (May 2025 –...',
          description: "",
          section: "News",},{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%79%6F%75@%65%78%61%6D%70%6C%65.%63%6F%6D", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/company/ckks-org", "_blank");
        },
      },{
        id: 'social-rss',
        title: 'RSS Feed',
        section: 'Socials',
        handler: () => {
          window.open("/feed.xml", "_blank");
        },
      },];
