// Qdrant 集合 JSON Schema 中文本地化
// 只修改 title / description，不改变字段名、枚举值或校验规则。
// 专有名词（如 Cosine、int8、cold 等）保持原样。

const ZH = {
  "objectTitles": {
    "CreateCollection": {
      "title": "创建 Qdrant 集合",
      "description": "新建集合时的完整配置，可指定向量、分片、副本、索引、优化器、量化等参数。"
    },
    "UpdateCollection": {
      "title": "更新 Qdrant 集合",
      "description": "更新已有集合的参数。未提供的字段将保持原值不变。"
    },
    "VectorParams": {
      "title": "稠密向量参数",
      "description": "单一稠密向量（dense vector）的维度、距离函数、索引与存储方式。"
    },
    "VectorParamsDiff": {
      "title": "稠密向量更新参数",
      "description": "更新已有稠密向量的 HNSW、量化、内存放置等参数。"
    },
    "HnswConfigDiff": {
      "title": "HNSW 索引配置",
      "description": "近似最近邻图索引参数，控制搜索精度、建索引速度与内存占用。"
    },
    "OptimizersConfigDiff": {
      "title": "优化器配置",
      "description": "段合并、索引构建与 flush 策略，影响写入吞吐与查询延迟。"
    },
    "WalConfigDiff": {
      "title": "WAL 配置",
      "description": "预写日志（WAL）的段大小与保留策略，影响写入持久化与故障恢复。"
    },
    "SparseVectorParams": {
      "title": "稀疏向量参数",
      "description": "稀疏向量（sparse vector）的索引与修正器配置。"
    },
    "SparseIndexParams": {
      "title": "稀疏向量索引参数",
      "description": "稀疏向量索引的存储与扫描策略。"
    },
    "CollectionParamsDiff": {
      "title": "集合基础参数",
      "description": "集合级基础参数更新，如副本数、payload 存储、ID 追踪器等。"
    },
    "BinaryQuantization": {
      "title": "二值量化（Binary）",
      "description": "将向量压缩为 1~2 bit，内存占用极小，适合超大规模近似检索。"
    },
    "BinaryQuantizationConfig": {
      "title": "二值量化配置",
      "description": "二值编码、查询编码与量化向量的内存放置策略。"
    },
    "ProductQuantization": {
      "title": "乘积量化（Product）",
      "description": "将向量分块并用较小码本表示，压缩率高、检索速度快。"
    },
    "ProductQuantizationConfig": {
      "title": "乘积量化配置",
      "description": "压缩比与量化向量的内存放置策略。"
    },
    "ScalarQuantization": {
      "title": "标量量化（Scalar）",
      "description": "将 float32 压缩为 int8，压缩比约 4:1，精度损失较小。"
    },
    "ScalarQuantizationConfig": {
      "title": "标量量化配置",
      "description": "标量量化类型、分位数与量化向量的内存放置策略。"
    },
    "TurboQuantization": {
      "title": "Turbo 量化",
      "description": "使用更低位宽进一步压缩向量，适合对内存极度敏感的场景。"
    },
    "TurboQuantQuantizationConfig": {
      "title": "Turbo 量化配置",
      "description": "Turbo 量化的位宽与量化向量的内存放置策略。"
    },
    "MultiVectorConfig": {
      "title": "多向量配置",
      "description": "每个点包含多个向量（如 ColBERT）时的比较器配置。"
    },
    "PayloadStorageParams": {
      "title": "Payload 存储参数",
      "description": "Payload 字段数据的内存放置策略。"
    },
    "IdTrackerParams": {
      "title": "ID 追踪器参数",
      "description": "点 ID 到内部偏移映射的内存放置策略。"
    },
    "StrictModeConfig": {
      "title": "严格模式",
      "description": "限制查询、写入与资源使用的运行时安全策略，适合多租户或公开 API。"
    },
    "StrictModeMultivector": {
      "title": "严格模式 - 多向量",
      "description": "多向量相关限制。"
    },
    "StrictModeSparse": {
      "title": "严格模式 - 稀疏向量",
      "description": "稀疏向量相关限制。"
    },
    "Distance": {
      "title": "距离函数",
      "description": "计算向量相似度的方法。Cosine 适合归一化向量；Euclid 适合绝对距离；Dot 用于语义搜索；Manhattan 适合稀疏高维。"
    },
    "Datatype": {
      "title": "向量数据类型",
      "description": "向量存储使用的数据类型。float32 精度最高；uint8、float16、turbo 系列可显著降低内存。"
    },
    "Memory": {
      "title": "内存放置策略",
      "description": "cold 按需读取、cached 启动预加载、pinned 常驻内存。频繁访问选 pinned，大表超内存选 cold。"
    },
    "Modifier": {
      "title": "稀疏向量修正器",
      "description": "对稀疏向量值的后处理：none 不处理；idf 按逆文档频率加权，适合关键词检索。"
    },
    "CompressionRatio": {
      "title": "压缩比",
      "description": "乘积量化的压缩倍数。x16 是常用平衡；更高压缩率降低内存但精度下降。"
    },
    "ScalarType": {
      "title": "标量类型",
      "description": "标量量化使用的数据类型，当前仅支持 int8。"
    },
    "BinaryQuantizationEncoding": {
      "title": "二值编码",
      "description": "存储向量的二值编码位数。one_bit 压缩最高；two_bits 等精度稍好。"
    },
    "BinaryQuantizationQueryEncoding": {
      "title": "查询二值编码",
      "description": "查询时使用的二值编码。非对称量化可提高精度但增加计算。"
    },
    "MultiVectorComparator": {
      "title": "多向量比较器",
      "description": "多向量相似度比较器，当前仅 max_sim。"
    },
    "MaxOptimizationThreadsSetting": {
      "title": "最大优化线程设置",
      "description": "auto 表示由 Qdrant 自动决定优化线程数。"
    },
    "ShardingMethod": {
      "title": "分片策略",
      "description": "auto 表示自动分片；custom 表示自定义分片，需要进一步配置。"
    },
    "TurboQuantBitSize": {
      "title": "Turbo 位宽",
      "description": "Turbo 量化使用的位数，越小压缩率越高但精度越低。"
    },
    "Disabled": {
      "title": "禁用量化",
      "description": "选择 Disabled 以关闭量化。"
    }
  },
  "propertyLabels": {
    "CreateCollection": {
      "vectors": {
        "title": "稠密向量配置",
        "description": "配置默认向量或多命名向量。一个集合可含多个向量字段，分别用于不同 嵌入（embedding）模型。每个向量需指定维度与距离函数。"
      },
      "shard_number": {
        "title": "分片数",
        "description": "集合的分片数量。读写并发高的多节点部署可适当增加；小表单机保持默认，减少管理开销。"
      },
      "sharding_method": {
        "title": "分片策略",
        "description": "auto 为自动分片，custom 为自定义分片。绝大多数场景使用 auto 即可。"
      },
      "replication_factor": {
        "title": "副本数",
        "description": "每个分片的副本数。提高副本数可提升读并发与可用性，但会占用更多存储。生产环境建议 ≥2。"
      },
      "write_consistency_factor": {
        "title": "写入一致性因子",
        "description": "写入操作需要成功写入的副本数。默认 1 为主副本成功即可；强一致性需求可适当提高，但写入延迟会增加。"
      },
      "on_disk_payload": {
        "title": "Payload 是否存磁盘（已弃用）",
        "description": "已弃用，请改用 payload.memory。开启后 payload 不常驻内存，可节省内存，但请求时从磁盘读取。仅在内存紧张且访问不频繁时考虑。"
      },
      "payload": {
        "title": "Payload 存储配置",
        "description": "控制 payload 字段在内存中的加载策略。过滤频繁的字段建议 cached 或 pinned；仅做存储选 cold。"
      },
      "id_tracker": {
        "title": "ID 追踪器配置",
        "description": "点 ID 到内部偏移映射的内存放置策略。搜索频繁时建议 pinned 或 cached。"
      },
      "hnsw_config": {
        "title": "HNSW 索引配置",
        "description": "稠密向量的图索引参数。高召回率场景提高 m 与 ef_construct；内存受限时降低 m。"
      },
      "wal_config": {
        "title": "WAL 日志配置",
        "description": "预写日志参数。写入压力大时增大段大小或保留数量可提升吞吐，但会占用更多磁盘。"
      },
      "optimizers_config": {
        "title": "优化器配置",
        "description": "段合并、索引构建与 flush 策略。写入频繁时调整段大小与 flush 间隔，平衡写入与查询。"
      },
      "quantization_config": {
        "title": "量化配置",
        "description": "选择 Scalar/Product/Binary/Turbo 中的一种量化方式，降低内存与加速检索。量化会轻微损失精度。"
      },
      "sparse_vectors": {
        "title": "稀疏向量配置",
        "description": "配置稀疏向量（如 SPLADE、关键词 one-hot）。适用于关键词扩展、长文本检索等场景。"
      },
      "strict_mode_config": {
        "title": "严格模式配置",
        "description": "启用后限制查询、写入与资源使用，适合多租户或公开 API，防止单一查询耗尽资源。"
      },
      "metadata": {
        "title": "元数据",
        "description": "任意 JSON 元数据，例如创建时间、模型版本、业务标签。"
      }
    },
    "UpdateCollection": {
      "vectors": {
        "title": "稠密向量更新",
        "description": "按向量名称更新已有稠密向量。空字符串名称可更新未命名默认向量。"
      },
      "optimizers_config": {
        "title": "优化器更新",
        "description": "更新集合级优化器参数。此操作会阻塞，直到当前优化完成。"
      },
      "params": {
        "title": "基础参数更新",
        "description": "更新副本数、payload 存储、ID 追踪器等集合基础参数。"
      },
      "hnsw_config": {
        "title": "HNSW 索引更新",
        "description": "更新集合级 HNSW 索引参数。未提供字段保持不变。"
      },
      "quantization_config": {
        "title": "量化配置更新",
        "description": "更新或切换量化方式。切换量化通常需要重建索引。"
      },
      "sparse_vectors": {
        "title": "稀疏向量更新",
        "description": "按名称更新已有稀疏向量配置。"
      },
      "strict_mode_config": {
        "title": "严格模式更新",
        "description": "更新运行时限制策略。"
      },
      "metadata": {
        "title": "元数据更新",
        "description": "更新集合元数据。设置某个 key 为 null 可删除该 key。"
      }
    },
    "VectorParams": {
      "size": {
        "title": "向量维度",
        "description": "稠密向量维度，如 768、1024、1536。必须与 嵌入（embedding）模型输出维度一致；创建后不可修改。"
      },
      "distance": {
        "title": "距离函数",
        "description": "向量相似度计算方法。Cosine 适合归一化向量；Euclid 适合绝对距离；Dot 用于语义搜索；Manhattan 适合稀疏高维。"
      },
      "hnsw_config": {
        "title": "HNSW 索引参数",
        "description": "为该向量单独指定 HNSW 图索引参数，覆盖集合级默认值。"
      },
      "quantization_config": {
        "title": "量化参数",
        "description": "为该向量单独指定量化方式。不同向量可独立选择是否压缩。"
      },
      "on_disk": {
        "title": "向量是否存磁盘（已弃用）",
        "description": "已弃用，请改用 memory。开启后原始向量存磁盘，可节省内存但访问更慢。"
      },
      "memory": {
        "title": "原始向量内存放置",
        "description": "原始向量数据的内存加载策略。高频查询选 pinned；大表超内存选 cold。"
      },
      "datatype": {
        "title": "向量数据类型",
        "description": "向量存储的数据类型。float32 精度最高；uint8、float16、turbo 系列可显著降低内存。"
      },
      "multivector_config": {
        "title": "多向量配置",
        "description": "每个点包含多个向量时使用（如 ColBERT）。需指定比较器，当前仅 max_sim。"
      }
    },
    "VectorParamsDiff": {
      "hnsw_config": {
        "title": "HNSW 索引参数",
        "description": "更新该向量的 HNSW 索引参数。"
      },
      "quantization_config": {
        "title": "量化参数",
        "description": "更新该向量的量化配置。"
      },
      "on_disk": {
        "title": "向量是否存磁盘（已弃用）",
        "description": "已弃用，请改用 memory。"
      },
      "memory": {
        "title": "原始向量内存放置",
        "description": "更新原始向量的内存加载策略。"
      }
    },
    "HnswConfigDiff": {
      "m": {
        "title": "图连接数 M",
        "description": "每个节点在索引图中的最大连接数。值越大搜索越精确、内存与建索引成本越高。常用 12~64。"
      },
      "ef_construct": {
        "title": "构建邻居数 ef_construct",
        "description": "建索引时考虑的邻居数量。值越大图质量越好，但建索引越慢。常用 64~200，高召回可设更高。"
      },
      "full_scan_threshold": {
        "title": "全扫描阈值（KB）",
        "description": "被查询向量总大小低于该阈值时优先全量扫描。小数据集或强过滤后剩余点很少时使用全扫描更快。"
      },
      "max_indexing_threads": {
        "title": "最大建索引线程数",
        "description": "后台构建 HNSW 的并行线程数。0 表示自动。高写入时可限制，避免占用全部 CPU。"
      },
      "on_disk": {
        "title": "HNSW 索引是否存磁盘（已弃用）",
        "description": "已弃用，请改用 memory。开启后 HNSW 图存磁盘，省内存但检索更慢。"
      },
      "memory": {
        "title": "HNSW 图内存放置",
        "description": "HNSW 索引图的内存加载策略。高频查询建议 pinned 或 cached；大表选 cold。"
      },
      "payload_m": {
        "title": "Payload 感知连接数 payload_m",
        "description": "为带 payload 过滤的字段额外建立的连接数。若常用 payload 过滤，建议与 m 保持一致。"
      },
      "inline_storage": {
        "title": "内联存储",
        "description": "将原始向量与量化副本内嵌到 HNSW 索引文件中，减少随机读、提升速度，但增加索引大小。需要启用量化。"
      }
    },
    "OptimizersConfigDiff": {
      "deleted_threshold": {
        "title": "删除比例阈值",
        "description": "段中已删除向量占比达到该阈值时触发段合并。写删频繁场景可适当降低以更快回收空间。"
      },
      "vacuum_min_vector_number": {
        "title": "最小回收向量数",
        "description": "段中向量数超过该值才触发 vacuum。大表可放宽，小表可保持较低。"
      },
      "default_segment_number": {
        "title": "默认段数",
        "description": "优化器目标保持的段数量。段数过少会导致写入阻塞，过多会增加查询合并开销。建议为 CPU 核心数的倍数。"
      },
      "max_segment_size": {
        "title": "最大段大小（KB）",
        "description": "单个段的最大大小。追求写入速度可设小；追求查询速度可设大。"
      },
      "memmap_threshold": {
        "title": "内存映射阈值（KB）",
        "description": "段向量超过该阈值后使用内存映射（mmap）。向量数据超过内存时启用，可支持更大容量但牺牲部分性能。"
      },
      "indexing_threshold": {
        "title": "索引阈值（KB）",
        "description": "未索引段大小超过该阈值时构建 HNSW 索引。小数据集可设低以提前建索引；写入频繁时适当提高。"
      },
      "flush_interval_sec": {
        "title": "强制刷盘间隔（秒）",
        "description": "两次强制 flush 的最小间隔。写多读少可提高以提升吞吐；读延迟敏感可降低。"
      },
      "max_optimization_threads": {
        "title": "最大优化线程数",
        "description": "每个分片并发运行的优化任务数。写入压力大时提高可加速段合并。"
      },
      "prevent_unoptimized": {
        "title": "阻止未优化段创建",
        "description": "启用后会尽量避免创建过大未优化段，减少后续重写，但可能降低写入吞吐。查询性能优先可开启。"
      }
    },
    "WalConfigDiff": {
      "wal_capacity_mb": {
        "title": "WAL 段大小（MB）",
        "description": "单个 WAL 文件的最大容量。写入量大时增大可减少文件切换，但恢复时间可能增加。"
      },
      "wal_segments_ahead": {
        "title": "预创建 WAL 段数",
        "description": "预先创建的 WAL 段数量，可减少写入时的文件创建延迟。"
      },
      "wal_retain_closed": {
        "title": "保留已关闭 WAL 段数",
        "description": "保留的已关闭 WAL 段数量，影响可恢复点与磁盘占用。"
      }
    },
    "SparseVectorParams": {
      "index": {
        "title": "稀疏向量索引",
        "description": "稀疏向量的索引参数。不填则使用集合级默认配置。"
      },
      "modifier": {
        "title": "稀疏向量修正器",
        "description": "对稀疏向量值的后处理。关键词检索建议使用 idf；普通 SPLADE 向量使用 none。"
      }
    },
    "SparseIndexParams": {
      "full_scan_threshold": {
        "title": "全扫描阈值",
        "description": "满足条件的点数量低于该阈值时，使用全扫描而非索引扫描。小过滤结果集可加速。"
      },
      "on_disk": {
        "title": "索引是否存磁盘（已弃用）",
        "description": "已弃用，请改用 memory。开启后稀疏索引存磁盘，省内存但查询更慢。"
      },
      "memory": {
        "title": "索引内存放置",
        "description": "稀疏向量索引的内存加载策略。高频查询建议 cached 或 pinned；低频大数据选 cold。"
      },
      "datatype": {
        "title": "索引数据类型",
        "description": "稀疏索引内部使用的数据类型，通常保持默认即可。"
      }
    },
    "CollectionParamsDiff": {
      "replication_factor": {
        "title": "副本数",
        "description": "更新每个分片的副本数量。提高可提升可用性与读并发。"
      },
      "write_consistency_factor": {
        "title": "写入一致性因子",
        "description": "更新写入操作需要成功写入的副本数。"
      },
      "read_fan_out_factor": {
        "title": "读扇出因子",
        "description": "向额外远程节点并行发送读请求的副本数，返回首个可用响应。提高可用性但增加网络开销。"
      },
      "read_fan_out_delay_ms": {
        "title": "读扇出延迟（毫秒）",
        "description": "发送扇出读请求前的等待时间。用于优先本地读取，超时后再查询副本。"
      },
      "on_disk_payload": {
        "title": "Payload 是否存磁盘（已弃用）",
        "description": "已弃用，请改用 payload.memory。"
      },
      "payload": {
        "title": "Payload 存储更新",
        "description": "更新 payload 字段的内存加载策略。"
      },
      "id_tracker": {
        "title": "ID 追踪器更新",
        "description": "更新点 ID 映射的内存加载策略。"
      }
    },
    "BinaryQuantization": {
      "binary": {
        "title": "二值量化配置",
        "description": "二值量化详细参数。"
      }
    },
    "BinaryQuantizationConfig": {
      "always_ram": {
        "title": "量化向量常驻内存（已弃用）",
        "description": "已弃用，请改用 memory。开启后量化向量始终驻内存。"
      },
      "memory": {
        "title": "量化向量内存放置",
        "description": "二值量化向量的内存加载策略。建议 pinned 以充分利用超快检索。"
      },
      "encoding": {
        "title": "二值编码",
        "description": "存储向量的二值编码位数。one_bit 压缩最高；two_bits 等精度稍好。"
      },
      "query_encoding": {
        "title": "查询二值编码",
        "description": "查询时使用的二值编码。非对称量化可提高精度但增加计算。"
      }
    },
    "ProductQuantization": {
      "product": {
        "title": "乘积量化配置",
        "description": "乘积量化详细参数。"
      }
    },
    "ProductQuantizationConfig": {
      "compression": {
        "title": "压缩比",
        "description": "PQ 压缩倍数。x16 是常用平衡；更高压缩率降低内存但精度下降。"
      },
      "always_ram": {
        "title": "量化向量常驻内存（已弃用）",
        "description": "已弃用，请改用 memory。"
      },
      "memory": {
        "title": "量化向量内存放置",
        "description": "乘积量化向量的内存加载策略。建议 pinned 或 cached。"
      }
    },
    "ScalarQuantization": {
      "scalar": {
        "title": "标量量化配置",
        "description": "标量量化详细参数。"
      }
    },
    "ScalarQuantizationConfig": {
      "type": {
        "title": "标量类型",
        "description": "当前仅支持 int8。按固定范围或分位数进行 8-bit 量化。"
      },
      "quantile": {
        "title": "分位数",
        "description": "分位数标量量化时的取值范围 [0.5,1.0]。值越小越省内存；0.99 保留更完整分布，精度更高。不填使用全量范围。"
      },
      "always_ram": {
        "title": "量化向量常驻内存（已弃用）",
        "description": "已弃用，请改用 memory。"
      },
      "memory": {
        "title": "量化向量内存放置",
        "description": "标量量化向量的内存加载策略。建议 pinned 或 cached。"
      }
    },
    "TurboQuantization": {
      "turbo": {
        "title": "Turbo 量化配置",
        "description": "Turbo 量化详细参数。"
      }
    },
    "TurboQuantQuantizationConfig": {
      "always_ram": {
        "title": "量化向量常驻内存（已弃用）",
        "description": "已弃用，请改用 memory。"
      },
      "memory": {
        "title": "量化向量内存放置",
        "description": "Turbo 量化向量的内存加载策略。建议 pinned 或 cached。"
      },
      "bits": {
        "title": "Turbo 位宽",
        "description": "Turbo 量化使用的位数，越小压缩率越高但精度越低。"
      }
    },
    "MultiVectorConfig": {
      "comparator": {
        "title": "比较器",
        "description": "多向量比较器。当前仅支持 max_sim（最大相似度）。"
      }
    },
    "PayloadStorageParams": {
      "memory": {
        "title": "Payload 内存放置",
        "description": "Payload 字段在内存中的加载策略。过滤频繁建议 pinned 或 cached；纯存储选 cold。"
      }
    },
    "IdTrackerParams": {
      "memory": {
        "title": "ID 映射内存放置",
        "description": "点 ID 到内部偏移映射的内存加载策略。搜索频繁建议 pinned 或 cached。"
      }
    },
    "StrictModeConfig": {
      "enabled": {
        "title": "启用严格模式",
        "description": "总开关。启用后，下方各项限制才会生效。"
      },
      "max_query_limit": {
        "title": "最大查询限制",
        "description": "单次查询返回结果的最大数量上限。防止客户端请求过大结果集拖垮服务。"
      },
      "max_timeout": {
        "title": "最大超时时间（秒）",
        "description": "允许的最大查询超时时间，避免慢查询长期占用资源。"
      },
      "unindexed_filtering_retrieve": {
        "title": "未索引过滤检索限制",
        "description": "在未索引字段上使用过滤时的最大点数限制，防止全表扫描。"
      },
      "unindexed_filtering_update": {
        "title": "未索引过滤更新限制",
        "description": "在未索引字段上更新/删除时的最大点数限制。"
      },
      "search_max_hnsw_ef": {
        "title": "搜索最大 HNSW ef",
        "description": "严格模式下允许的最大 HNSW ef 参数，限制搜索精度与计算量。"
      },
      "search_allow_exact": {
        "title": "允许精确搜索",
        "description": "是否允许关闭 HNSW 进行精确搜索。精确搜索召回率最高但计算昂贵。"
      },
      "search_max_oversampling": {
        "title": "最大过采样",
        "description": "量化搜索时允许的最大 oversampling 倍数。"
      },
      "upsert_max_batchsize": {
        "title": "写入最大批大小",
        "description": "单次 upsert 的最大点数，防止超大写入阻塞集群。"
      },
      "search_max_batchsize": {
        "title": "搜索最大批大小",
        "description": "单次搜索 batch 的最大点数。"
      },
      "max_collection_vector_size_bytes": {
        "title": "集合向量大小上限（字节）",
        "description": "限制集合向量数据总字节数，防止单一集合无限增长。"
      },
      "read_rate_limit": {
        "title": "读速率限制",
        "description": "每秒读取操作数上限。多租户场景可限制单租户读取并发。"
      },
      "write_rate_limit": {
        "title": "写速率限制",
        "description": "每秒写入操作数上限。"
      },
      "max_collection_payload_size_bytes": {
        "title": "Payload 大小上限（字节）",
        "description": "限制集合 payload 总字节数。"
      },
      "max_points_count": {
        "title": "集合点数上限",
        "description": "集合允许的最大点数量。"
      },
      "filter_max_conditions": {
        "title": "最大过滤条件数",
        "description": "单次查询过滤条件数量上限。"
      },
      "condition_max_size": {
        "title": "单个条件最大长度",
        "description": "单个过滤条件允许的最大条目数，例如 MatchAny 列表长度。"
      },
      "multivector_config": {
        "title": "多向量限制配置",
        "description": "限制多向量相关参数。"
      },
      "sparse_config": {
        "title": "稀疏向量限制配置",
        "description": "限制稀疏向量相关参数。"
      },
      "max_payload_index_count": {
        "title": "最大 Payload 索引数",
        "description": "单个集合允许的 payload 索引字段数量上限。"
      },
      "max_resident_memory_percent": {
        "title": "最大常驻内存百分比",
        "description": "允许该集合占用的节点内存百分比上限。"
      }
    },
    "StrictModeMultivector": {
      "max_vectors": {
        "title": "每点多向量最大数",
        "description": "每个点多向量的最大数量。"
      }
    },
    "StrictModeSparse": {
      "max_length": {
        "title": "稀疏向量最大长度",
        "description": "单个稀疏向量的最大非零元素数量。"
      }
    }
  }
};

function resolveRef(root, ref) {
  if (typeof ref !== 'string' || !ref.startsWith('#/$defs/')) return null;
  return root?.$defs?.[ref.split('/').pop()] ?? null;
}

function setObjectLabels(node, context) {
  const labels = ZH.objectTitles[context];
  if (labels && node && typeof node === 'object') {
    if (labels.title) node.title = labels.title;
    if (labels.description) node.description = labels.description;
  }
}

function setPropertyLabel(node, context, key) {
  const labels = ZH.propertyLabels[context]?.[key] || ZH.propertyLabels.common?.[key];
  if (labels && node && typeof node === 'object') {
    if (labels.title) node.title = labels.title;
    if (labels.description) node.description = labels.description;
  }
}

function childContextFromRef(node) {
  if (node && typeof node === 'object') {
    if (node.$ref && node.$ref.startsWith('#/$defs/')) {
      return node.$ref.split('/').pop();
    }
    const ap = node.additionalProperties;
    if (ap && typeof ap === 'object' && ap.$ref && ap.$ref.startsWith('#/$defs/')) {
      return ap.$ref.split('/').pop();
    }
  }
  return null;
}

export function localizeCollectionSchema(schema, mode = 'create') {
  if (!schema || typeof schema !== 'object') return schema;

  // 深拷贝，保证不污染原始 schema（原始 schema 仍用于校验与提交）
  const root = JSON.parse(JSON.stringify(schema));
  const rootName = mode === 'update' ? 'UpdateCollection' : 'CreateCollection';
  const visited = new WeakSet();

  function walk(node, context, skipOwnObjectLabels = false) {
    if (!node || typeof node !== 'object') return;
    if (visited.has(node)) return;
    visited.add(node);

    if (!skipOwnObjectLabels) {
      setObjectLabels(node, context);
    }

    if (node.properties && typeof node.properties === 'object') {
      for (const [key, sub] of Object.entries(node.properties)) {
        setPropertyLabel(sub, context, key);

        let childContext = `${context}.${key}`;
        let resolved = null;

        if (sub.$ref && sub.$ref.startsWith('#/$defs/')) {
          childContext = sub.$ref.split('/').pop();
          resolved = resolveRef(root, sub.$ref);
        } else if (Array.isArray(sub.anyOf)) {
          const firstRef = sub.anyOf.find((it) => it?.$ref?.startsWith('#/$defs/'));
          const firstAp = sub.anyOf.find((it) => it?.additionalProperties?.$ref?.startsWith('#/$defs/'));
          childContext = firstRef?.$ref?.split('/').pop() || firstAp?.additionalProperties?.$ref?.split('/').pop() || childContext;
        } else if (sub.additionalProperties && typeof sub.additionalProperties === 'object') {
          const ap = sub.additionalProperties;
          if (ap.$ref && ap.$ref.startsWith('#/$defs/')) {
            childContext = ap.$ref.split('/').pop();
            resolved = resolveRef(root, ap.$ref);
          }
        }

        if (resolved) {
          walk(resolved, childContext);
        } else {
          walk(sub, childContext, true);
        }
      }
    }

    for (const combo of ['anyOf', 'oneOf', 'allOf']) {
      if (Array.isArray(node[combo])) {
        for (const it of node[combo]) {
          const childContext = childContextFromRef(it) || context;
          // 给 anyOf/oneOf 选项设置中文标题，便于 RJSF 下拉/单选展示
          if (childContext && ZH.objectTitles[childContext]) {
            const labels = ZH.objectTitles[childContext];
            if (labels.title && (!it.title || it.title === '')) it.title = labels.title;
            if (labels.description && (!it.description || it.description === '')) it.description = labels.description;
          }
          walk(it, childContext);
        }
      }
    }

    if (node.additionalProperties && typeof node.additionalProperties === 'object') {
      const ref = node.additionalProperties.$ref;
      if (typeof ref === 'string' && ref.startsWith('#/$defs/')) {
        const childContext = ref.split('/').pop();
        const resolved = resolveRef(root, ref);
        if (resolved) walk(resolved, childContext);
      } else {
        walk(node.additionalProperties, `${context}[*]`, true);
      }
    }

    if (node.$defs && typeof node.$defs === 'object') {
      for (const [name, def] of Object.entries(node.$defs)) {
        walk(def, name);
      }
    }
  }

  walk(root, rootName);
  return root;
}

export default localizeCollectionSchema;
