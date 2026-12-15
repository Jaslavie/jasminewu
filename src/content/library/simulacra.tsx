import Divider from "@/components/global/Divider";
import NoteLink from "@/components/notes/NoteLink";
import { Citation } from "@/components/ui/Tooltip";

export default function SimulacraNote() {
  return (
    <>
      <p>
        A few decades ago, libraries were one of the only places we could
        acquire knowledge about the world. This process of knowledge acquisition
        involved browsing shelves of possibly unrelated context before arriving
        at the original objective of learning
        <Citation
          number={1}
          content={
            <>
              The slave boy from{" "}
              <NoteLink href="https://en.wikipedia.org/wiki/Meno">
                Plato&rsquo;s Meno
              </NoteLink>{" "}
              goes through a similar process of discovery -- whereby he
              naturally discovers the Pythagorean theorem via exploration
              without having directly defined this objective.
            </>
          }
        />
        . Now, the process of discovery is almost mechanical: prompts can be
        optimized to return an exact fact, skipping search and discovery
        entirely. Knowledge is curated into functional units we can commoditize
        and trade with artificial agents, fully replacing the natural (possibly
        chaotic) process of learning. Once detached from shared context, those
        units can be more easily reassembled and customized to each person
        (personalization all the way down).
      </p>

      <p>
        <NoteLink href="https://en.wikipedia.org/wiki/Jean_Baudrillard">
          Jean Baudrillard
        </NoteLink>{" "}
        gives a name to this kind of replacement. His concept of simulation
        describes the point at which an artificial model fully overtakes the
        original object it was meant to represent until what remains is a
        containerized reality of symbols that operate without any need for the
        original (what he calls the &ldquo;hyperreality&rdquo;). On-command fact
        retrieval is one such model: it replaces the messy process of
        &ldquo;finding out&rdquo;, until the process itself starts to feel
        unnecessary. In the 80s, these symbols were usually mass-produced
        objects (movies, video games, supermarkets). Disneyland simulates child
        fantasy and replaces real life. You can find pre-made meals in a local
        supermarket without having to cook.
      </p>

      <p>
        These hyperrealities were historically controlled by a few central
        groups, namely government or a corporation. Artificial agents now enable
        each person to customize/generate these realities.{" "}
        <NoteLink href="https://www.slashcam.com/news/single/Google-DeepMind-Genie-3---generate-interactive-wor-19445.html">
          Video generation and VR simulation
        </NoteLink>{" "}
        create a million variations of the real world. The shared fabric of
        referents -- in shared books or even the same news event that two people
        name identically while holding incompatible versions of what
        &ldquo;happened&rdquo; -- that used to exist is replaced with
        hyper-personalized referents tuned to each person. We may witness a
        world where everyone can generate their own version of a video game or a
        movie. The &ldquo;echo chamber&rdquo; of social media is a specific
        outcome of this fracturing. Perhaps more dangerously, the substitution
        for fundamental cognitive processes like learning, which we may consider
        our most sacred human faculty, with the immediate delivery of facts.
        This is all to say: all information we consume nowadays is customized.
        We can still compare notes afterward, but we are no longer reading from
        the same page and no amount of cross-sharing recovers the original text.
      </p>

      <p>
        TLDR; Artificial agents are accelerating Baudrillard&rsquo;s
        hyperreality, though the implications are beyond those presented by
        shared simulation. Agents present *on-demand*, hyperpersonalized
        simulation which a) fractures shared reality and b) blurs the line
        between human and machine.
        <br />
        <br />
        <i>
          **Note, I do not believe we should remove agents at all. Rather, the
          dangers lie in lack of principled engagement with said agents and
          treating them as wholly human or wholly not.
        </i>
      </p>

      <Divider />

      <h3>THE HYPERPERSONALIZED MICROCOSM</h3>
      <p>
        We have experienced several types of compression throughout human
        history: compression of hunter-gathering into farming, then into a
        trade-system where goods are exchanged in a market, finally into grocery
        stores where small groups of owners control the range of production.
        Baudrillard discusses one such compression in the form of culture.
        Museums/exhibits like the Centre Pompidou are highly regulated
        microcosms of cultural values (particularly of social equality), but
        ultimately compress culture into a single, highly sanitized
        representation.
      </p>

      <p>
        Agents accelerate this by introducing personalization configs into these
        microcosms -- whereby culture and human workflows can be compressed into
        standardized units tuned to each persons beliefs. That is the mechanism
        behind fractured shared reality. A few examples of this:
      </p>

      <p>
        <i>Compression of information:</i> Compared to the mass production in
        the 80s where information can be controlled by certain groups, each
        person can now control the way they receive information. Chatbots
        present information conditioned on the questions they are asked. Facts
        now become a personalized medium different per individual.
      </p>

      <p>
        <i>Compression of workflows:</i> procedures and habits are then
        automated on top of this information (ex: proactive assistants that buy
        things and text others for you). Agents can now simulate human behavior
        itself.
      </p>

      <p>
        <i>Compression of learning:</i> Finally, the learning process collapses.
        Knowledge acquisition is meant to have an innate element of serendipity.
        Scientific discovery is composed of experimentation, revision to the
        original hypothesis, and insight
        <Citation
          number={2}
          content={
            <>
              Herbert A. Simon treats scientific discovery as ordinary problem
              solving: insight and intuition are acts of recognition over domain
              knowledge instead of a separate mystical faculty. See{" "}
              <NoteLink href="https://iiif.library.cmu.edu/file/Simon_box00069_fld05349_bdl0001_doc0001/Simon_box00069_fld05349_bdl0001_doc0001.pdf">
                Scientific Discovery as Problem Solving
              </NoteLink>
              .
            </>
          }
        />
        . Researching into one topic can lead to rabbit holes
        into another. We increasingly see this mediatory layer of knowledge
        acquisition being removed in favor of immediacy. We can ask ChatGPT to
        give us a fact at command. Social media algorithms will engineer the
        discovery process for us so we conveniently do not need to do so
        ourselves
        <Citation
          number={3}
          content={
            <>
              The experience machine is a thought experiment against convenience
              and absolute pleasure as the all-encompassing human goal. By
              extension, we may desire to experience friction and negative
              emotions as it adds to the &ldquo;realness&rdquo; of the human
              experience (
              <NoteLink href="https://en.wikipedia.org/wiki/Experience_machine">
                Experience machine
              </NoteLink>
              ). At some point, we may desire to &ldquo;engineer&rdquo; the
              friction we&rsquo;ve sterilized away. Gyms may be considered a
              physical variation of activity we&rsquo;ve removed from daily
              life.
            </>
          }
        />
        . Importantly though, information gathering is no longer an act of
        discovery. There is an element of this that&rsquo;s mechanical &ndash;
        similar to a factory machine (which we may consider a proper analogy for
        the education system nowadays) where knowledge itself is merely a
        collection of facts that we must slot into our memory bank.
      </p>

      <Divider />

      <h3>IMPLICATIONS OF HYPERPERSONALIZATION</h3>
      <p>
        (1) Loss of shared experience: Historically, only the rich were able to
        dramatically alter their experiences (i.e. via extravagant portraits,
        decorated homes, etc.). However, access to hyperpersonalized realities
        is no longer a unique privilege. It is available to everyone, which
        means that everyone now can design their own experiences of reality
        which creates more fragmentation. Imagine that art museums were
        historically places for two people to observe the same painting and
        generate two vastly different interpretations. Now, the shared reality
        itself disappears. Instead, we are able to generate our own art to
        express ourselves. This is a microcosmic example of world compression
        and hyperpersonalization where the assumption of a shared strand of
        experience no longer holds.
      </p>

      <p>
        (2) Truth becomes hyperpersonalized: Information is a physical system that
        human-made institutions control, thus most of our creative liberty was
        engaged in the analysis of these shared facts. Now that that information
        can be individually designed, this too becomes absorbed into the
        creative process. The implication is that we are no longer passive
        consumers of shared facts. This is a dangerous responsibility as it
        entails the fragmentation of representation: the primary source
        necessarily disappears in favor of a consolidated summary influenced by
        each individual&rsquo;s beliefs.
      </p>

      <p>
        (3) Separation from authentic forms: We are adding multiple orders of
        separation between us and the &ldquo;authentic forms&rdquo;. While not
        unique (in the past, paintings were used to represent faraway places),
        increasingly we are no longer incentivized to experience the physical
        reality. To experience the digitized version is much more convenient,
        and it increasingly appears to mirror reality.
      </p>

      <Divider />

      <h3>THE CONSCIOUS(?) &ldquo;OTHER&rdquo;</h3>
      <p>
        Baudrillard criticizes the Western distinction between animals and
        humans. The former is regarded as an unconscious beast in a
        &ldquo;radically inferior world&rdquo; (in &ldquo;The Animals: Territory
        and Metamorphoses&rdquo;). In affectionate domestication and in
        butchery, these &ldquo;objects&rdquo; are of lesser virtues than human
        logic/reason and thus can be subjugated. We share a similar relationship
        with AI, which we simultaneously treat as tools while desiring to
        instill it with human-like consciousness.
      </p>

      <p>
        A difference here is that AI can mirror the activities of humans that
        make it easier to integrate it within our world. We recognize these
        mechanical brains we&rsquo;ve produced may never reach true
        phenomenological existence (i.e. &ldquo;consciousness&rdquo;), yet we
        engage with it as if it&rsquo;s human. And yet more, we desire to
        control and &ldquo;teach&rdquo; it morals and the proper way to acquire
        knowledge (I discuss something similar in the context of Frankenstein{" "}
        <NoteLink href="/library/frankenstein">here</NoteLink>
        ). This blurs the comfortable boundary we&rsquo;ve created between us
        and AI. Disturbingly, as it grows to appear more human, we can hardly
        tell what the difference is anymore. Suddenly as the systems we&rsquo;ve
        coaxed into existence grow more like us, the difference may not even
        matter anymore &ndash; since functionally, interacting with an AI may
        have the same qualities of interacting with a human. Eventually, it may
        have the same influence on our well-being as a human.
      </p>

      <p>
        This produces a strange colonial dynamic between humans and AI where we
        (1) observe it like a zoo animal, very different from ourselves and (2)
        yet desire to teach it our moral doctrine and make it behave more like
        us. Part of this is influenced by the extreme pressure for scientific
        progress. Of course, there will always be a distinction between animal
        and human perception &ndash; the same applies to machines, which makes
        the push to &ldquo;make it think more like us&rdquo; more difficult of
        an argument. Animals nevertheless experience symbols and dream, yet they
        dream very differently from us, thus how can we assume we understand
        their reasoning process?
      </p>

      <p>
        The important question may not be whether machine consciousness is
        possible (which the industry seems quite fond of obsessing over with
        &ldquo;AGI&rdquo;), but of how these &ldquo;signs of
        consciousness&rdquo; (in the way AI can have{" "}
        <NoteLink href="https://therepublicjournal.com/essays/the-real-and-the-unreal/">
          empathy
        </NoteLink>{" "}
        and seem to think like us) can nevertheless functionally influence our
        society. As we continue embedding AI agents into our society, there may
        be a point in which we forget that these are &ldquo;other&rdquo; forms
        and not our own. We may accidentally treat them as human, when they
        require different treatment and by doing so neglect them and ourselves.
      </p>

      <Divider />

      <h3>ADDITIONAL READING</h3>
      <ol>
        <li>
          <NoteLink href="https://philarchive.org/archive/VIDAAC">
            philarchive.org/archive/VIDAAC
          </NoteLink>
        </li>
        <li>
          <NoteLink href="https://phys.org/news/2026-02-frictionless-ai-human-growth.html">
            Frictionless AI and human growth
          </NoteLink>
        </li>
        <li>
          <NoteLink href="https://therepublicjournal.com/essays/the-real-and-the-unreal/">
            The Real and the Unreal
          </NoteLink>
        </li>
      </ol>
    </>
  );
}
