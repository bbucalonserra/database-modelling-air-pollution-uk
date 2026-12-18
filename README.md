# database-modelling-air-pollution-uk


## Set environment
Env python
1. python -m venv .venv
2. source .venv/Scripts/activate
3. python -m pip install --upgrade pip
4. pip freeze > requirements.txt


For install requirements:
pip install -r requirements.txt


## Stage 1
### 1.1 Choose a source of open data
Source from project: https://get-air-pollution-data.service.gov.uk/hubpage 
Important information. The dataset:
1. Is open and real, therefore it is not generated artificially for learning or research
2. There is not a normalised relational model for the data that has been published already

### 1.2 Assess the dataset in your report
Criterias:

- **1. Quality, level of detail, documentation, interrelation, use, discoverability**
    - **1.1 Quality**
        - 1.1.1 Data quality refers to how accurate, complete, consistent and trustworthy the data are. **Producer is trustworthy (government), accurate stands for errors (how would I measure errors?), complete go for null information and consistent means for example column a is 1 and column b is 2, column c is a + b and it's 4 not 3.**
        - 1.1.2 When data come from an external source, there is little or no control over their quality, so it is necessary to consider how far the provider can be trusted (trustworthiness).
        - 1.1.3 A cleaning stage is required: checking the quality and level of detail of the data to ensure they are appropriate for the new database.
        - 1.1.4 Typical problems: crowd-sourced data or data held in spreadsheets are often inconsistent and need quality checks.
    - **1.2 Level of detail**
        - 1.2.1 Modelling a real-world object is necessarily a selective, and to some extent distorting, process, since it is impossible to represent every aspect of it. The result depends both on the object being modelled and on the modeller's preferences and biases. This is summarised by GRANULARITY.
        - 1.2.2 Data are ambiguous when they are encoded at a different level of detail from the one required. Ambiguous does not mean false. This is summarised by AMBIGUITY, example: date is UTC/GMT or local time with summer time (BST)? And 01:00 is beginning or end of hour? The units such as CO in mg/m³ and the rest in ug/m³ has no indication. ws, wd, air temp are side by side as measured but they are modeled (only presented here https://openair-project.github.io/openair/reference/importUKAQ.html and here https://rdrr.io/cran/openair/man/importUKAQ.html)
        - 1.2.3 The same book may carry three forms of title (spine title, title-page title and text title), each suited to a different retrieval task. A historian of gardening would even need the content of the book, not just its metadata.
        - 1.2.4 Data are incomplete when they lack information needed for the intended use, even if the provider does not consider anything to be missing. In summary so2 and co in most stations are not measured (because stations don't measure them)
    - **1.3 Documentation**
        - 1.3.1 Missing documentation leads to ambiguity: for instance, a price field that does not state whether it is a list price, a sale price or a price including tax, or dimensions given without a unit of measurement (centimetres or inches).
        - 1.3.2 Good practice includes documenting how the data were collected, as expected of publicly funded research datasets.
        - 1.3.3 In practice: does the dataset's documentation answer the questions one would otherwise have to ask the provider?
    - **1.4 Interrelation**
        - 1.4.1 Interoperability allows several organisations, each producing part of a larger picture, to pool their data and build something bigger.
        - 1.4.2 The Linked Open Data Cloud (January 2021) shows each freely available dataset as a circle and each line as the use of one resource by another, i.e. a dependency.
        - 1.4.3 Structural issues arise when identifiers from one source do not match another's (e.g. a supplier's product codes versus internal product codes), requiring a cross-reference table.
        - 1.4.4 Combining two datasets is acceptable provided there is a benefit in linking them.
    - **1.5 Use**
        - 1.5.1 The intended use determines which data matter. For a book, an online retailer cares about weight, a librarian about shelf height, a collector or antiquarian about date and edition, and a historian about content.
        - 1.5.2 The structure of external data has been decided by the provider according to their own needs, or their perception of their clients' needs, which may differ from those of the new application.
    - **1.6 Discoverability**
        - 1.6.1 A product cannot be bought if nobody knows it exists; making data available aids discovery, which is why companies share their catalogue data freely.
        - 1.6.2 Likewise, music publishers share detailed metadata about artists, release dates and tracks with streaming companies so that releases can be found.
        - 1.6.3 Datasets in the Linked Open Data Cloud are published on the semantic web precisely so that they can be found and reused.

- **2. Terms of use**
    - **2.1 Reuse agreement**
        - 2.1.1 A reuse agreement must define what is meant by "the data".
        - 2.1.2 It must state to whom the data may be passed on and how widely they may be distributed.
        - 2.1.3 It must state what may be done with the data (restrictions on processing).
    - **2.2 Legal context**
        - 2.2.1 These restrictions are legal in nature, similar to software licensing.
        - 2.2.2 Data published on the web cross national boundaries, yet remain subject to the laws of both the country of distribution and the country of use.
    - **2.3 Reasons to publish openly**
        - 2.3.1 Commercial: driving sales by making products discoverable.
        - 2.3.2 Ethical: supporting the common good.
        - 2.3.3 Contractual: publicly funded work and research funders often require open data.
        - 2.3.4 Interoperability: pooling data with other organisations to build something larger.
    - **2.4 Reasons not to publish openly**
        - 2.4.1 Restrictions on the source data, such as commercial sensitivity, intellectual property or privacy (e.g. personal medical records).
        - 2.4.2 A wish to control how the data are used.
        - 2.4.3 The data being the product itself, as with the UK postcode database, which is sold and may not be republished or resold.
    - **2.5 Licences**
        - 2.5.1 Open data does not mean unrestricted data: they may still be governed by licence terms controlling redistribution or resale.
        - 2.5.2 Ball, A. (2014) "How to license research data", DCC How-to Guides, Edinburgh: Digital Curation Centre, compares licences for open data and shows that the issues arising for data differ from those for software.

3. Applying the criteria to the dataset

| Criterion | Question to answer |
|---|---|
| Quality | Are there errors, empty fields or inconsistencies? Is the producer of the data trustworthy? |
| Level of detail | Is the level of detail suitable for the research questions? Is anything missing, too coarse or too fine? |
| Documentation | Is there a data dictionary? Are units, codes and meanings explained? |
| Interrelation | Does it use identifiers that allow linking to other datasets? Will it be combined with another? |
| Use | What was the dataset created for? Does that match the intended use? |
| Discoverability | Was it easy to find? Is it on a portal, with metadata and a stable URL? |
| Terms of use | What is the licence (CC BY, OGL, etc.)? Does it allow reuse and redistribution? Does it require attribution? Does it contain personal data? |